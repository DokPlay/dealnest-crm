import json

from django import forms
from django.conf import settings
from django.forms.models import model_to_dict
from django.http import FileResponse, HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_http_methods

from .models import Deal


class DealForm(forms.ModelForm):
    class Meta:
        model = Deal
        fields = ["title", "company", "amount", "stage", "note"]


@require_GET
@ensure_csrf_cookie
def index(request):
    path = settings.DIST / "index.html"
    if not path.is_file():
        return HttpResponse("Run npm ci and npm run build in frontend first.", status=503)
    return FileResponse(path.open("rb"), content_type="text/html; charset=utf-8")


@require_http_methods(["GET", "POST"])
def deals(request):
    if request.method == "GET":
        return JsonResponse({"deals": list(Deal.objects.values("id", *DealForm.Meta.fields))})
    return save_deal(request)


@require_http_methods(["PATCH"])
def change_deal(request, pk):
    return save_deal(request, get_object_or_404(Deal, pk=pk))


def save_deal(request, deal=None):
    if request.content_type != "application/json":
        return JsonResponse({"error": "Expected JSON."}, status=415)
    try:
        changes = json.loads(request.body)
    except (ValueError, RecursionError):
        return JsonResponse({"error": "Invalid JSON."}, status=400)
    if not isinstance(changes, dict) or not changes or changes.keys() - set(DealForm.Meta.fields):
        return JsonResponse({"error": "Check the deal fields."}, status=400)
    for field, value in changes.items():
        expected = int if field == "amount" else str
        if type(value) is not expected:
            return JsonResponse({"error": f"Invalid value for {field}."}, status=400)

    values = model_to_dict(deal) if deal else {"stage": Deal.Stage.NEW}
    form = DealForm({**values, **changes}, instance=deal)
    if not form.is_valid():
        field = next(iter(form.errors))
        return JsonResponse({"error": f"{field.title()}: {form.errors[field][0]}"}, status=400)
    saved = form.save(commit=False)
    if deal:
        saved.save(update_fields=[*changes, "updated_at"])
        saved.refresh_from_db()
    else:
        saved.save()
    return JsonResponse({"id": saved.pk, **model_to_dict(saved)}, status=200 if deal else 201)

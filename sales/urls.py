from django.urls import path

from . import views

urlpatterns = [
    path("", views.index),
    path("api/deals/", views.deals),
    path("api/deals/<int:pk>/", views.change_deal),
]

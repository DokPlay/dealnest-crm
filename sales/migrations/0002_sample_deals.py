from django.db import migrations

EXAMPLES = [
    ("Brand refresh", "Elm & Kite", 8400, "new", "Schedule an intro call"),
    ("Retail launch", "Juniper Row", 6200, "new", "Confirm the launch window"),
    ("Studio portfolio", "Vela Forms", 4700, "new", "Request the image library"),
    ("Member dashboard", "Orbit Loom", 16500, "discovery", "Map the onboarding flow"),
    ("Product packaging", "Dune Pantry", 7200, "discovery", "Review samples on Friday"),
    ("Storefront redesign", "Echo Grove", 12000, "proposal", "Send revised scope"),
    ("Visual identity", "Peach Index", 5900, "proposal", "Follow up on the estimate"),
    ("Booking portal", "Fern Harbor", 18900, "won", "Kickoff confirmed"),
    ("Launch campaign", "Flint Violet", 9500, "won", "Handoff complete"),
]


def seed(apps, schema_editor):
    Deal = apps.get_model("sales", "Deal")
    for title, company, amount, stage, note in reversed(EXAMPLES):
        Deal.objects.using(schema_editor.connection.alias).create(
            title=title, company=company, amount=amount, stage=stage, note=note
        )


class Migration(migrations.Migration):
    dependencies = [("sales", "0001_initial")]
    operations = [migrations.RunPython(seed)]

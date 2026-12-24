from django.core.validators import MaxValueValidator
from django.db import models


class Deal(models.Model):
    class Stage(models.TextChoices):
        NEW = "new", "New leads"
        DISCOVERY = "discovery", "Discovery"
        PROPOSAL = "proposal", "Proposal"
        WON = "won", "Won"

    title = models.CharField(max_length=80)
    company = models.CharField(max_length=60)
    amount = models.PositiveIntegerField(validators=[MaxValueValidator(999_999_999)])
    stage = models.CharField(max_length=12, choices=Stage.choices, default=Stage.NEW)
    note = models.CharField(max_length=180, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at", "-pk"]

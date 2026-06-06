# Generated manually — remove fine fields from loans

from decimal import Decimal
from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('loans', '0002_loan_fine_amount_loan_fine_paid'),
    ]

    operations = [
        migrations.RemoveField(
            model_name='loan',
            name='fine_amount',
        ),
        migrations.RemoveField(
            model_name='loan',
            name='fine_paid',
        ),
    ]
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import BaseUser, assign_to_user_group

@receiver(post_save, sender=BaseUser)
def assign_group_on_user_creation(sender, instance, created, **kwargs):
    if created:
        assign_to_user_group(instance, instance.user_type)

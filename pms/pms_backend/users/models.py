from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin, Group, Permission
from django.contrib.contenttypes.models import ContentType
from django.db import models
from django.template.defaultfilters import lower
from django.utils.translation import gettext_lazy as _
from django.core.exceptions import ObjectDoesNotExist, ValidationError

from . permissions_config import GROUP_PERMISSIONS_MAP
from common.models import BaseModels

# Mapping user_type to group_name
class UserTypeChoices(models.TextChoices):
    ASSOCIATE = "Associate", _("Associates")
    MANAGER = "Manager", _("Managers")

USER_TYPE_TO_GROUP = {
    UserTypeChoices.ASSOCIATE: 'ASSOCIATE',
    UserTypeChoices.MANAGER: 'MANAGER'
}

def assign_to_user_group(user, user_type):
    try:
        group_name = USER_TYPE_TO_GROUP.get(user_type)
        if not group_name:
            raise ValueError(f"No group mapping defined for user_type: {user_type}")

        config = GROUP_PERMISSIONS_MAP.get(group_name)
        if not config:
            raise ValueError(f"No permission config found for group: {group_name}")

        # 1. Get or create the group
        user_group, _ = Group.objects.get_or_create(name=group_name)

        # 2. Get content type for target model
        content_type = ContentType.objects.get(
            app_label=config['app_label'],
            model=lower(config['model'])
        )

        # 3. Create and assign permissions to group
        for codename in config['permissions']:
            permission, _ = Permission.objects.get_or_create(
                codename=codename,
                content_type=content_type,
                defaults={'name': f'Can {codename.replace("_", " ")}'}
            )
            user_group.permissions.add(permission)

        # 4. Add group to user
        if not user.groups.filter(name=group_name).exists():
            user.groups.add(user_group)

    except ObjectDoesNotExist as e:
        raise ObjectDoesNotExist(f"Error assigning permissions: {e}")
    except ValidationError as e:
        raise ValueError(f"{e} Validation Failed")

class CustomUserManager(BaseUserManager):
    def create_user(self, email, first_name, last_name, user_type, password=None, **extra_fields):
        """Create and return a user with an email, first name, last name, user type, and password."""
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        user = self.model(email=email, first_name=first_name, last_name=last_name, user_type=user_type, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        assign_to_user_group(user, user_type)
        return user

    def create_superuser(self, email, first_name, last_name, user_type, password=None, **extra_fields):
        """Create and return a superuser with an email, first name, last name, user type, and password."""
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')

        return self.create_user(email, first_name, last_name, user_type, password=password, **extra_fields)

class BaseUser(AbstractBaseUser, BaseModels, PermissionsMixin):
    first_name = models.CharField(max_length=255)
    middle_name = models.CharField(max_length=255, blank=True)
    last_name = models.CharField(max_length=255)
    email = models.EmailField(max_length=255, unique=True)
    password = models.CharField(max_length=255, blank=True)

    # Add these fields to meet Django's requirements
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_superuser = models.BooleanField(default=False)

    user_type = models.CharField(max_length=255, choices=UserTypeChoices, default=UserTypeChoices.MANAGER)

    # Specify that 'username' is not used
    username = None

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name', 'user_type']

    objects = CustomUserManager()

    def __str__(self):
        return f"{self.first_name} {self.last_name}"

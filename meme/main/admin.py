from django.contrib import admin
from .models import Meme

@admin.register(Meme)
class MemeAdmin(admin.ModelAdmin):
    list_display = ['title', 'created_at']
    list_filter = ['created_at']
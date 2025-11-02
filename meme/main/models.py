from django.db import models
import uuid

def meme_upload_path(instance, filename):
    ext = filename.split('.')[-1]
    filename = f"{uuid.uuid4()}.{ext}"
    return f"memes/original/{filename}"

def meme_final_upload_path(instance, filename):
    ext = filename.split('.')[-1]
    filename = f"{uuid.uuid4()}.{ext}"
    return f"memes/final/{filename}"

class Meme(models.Model):
    title = models.CharField(max_length=200, default="Безымянный мем")
    original_image = models.ImageField(upload_to=meme_upload_path)
    final_meme = models.ImageField(upload_to=meme_final_upload_path, null=True, blank=True)
    top_text = models.CharField(max_length=100, blank=True)
    bottom_text = models.CharField(max_length=100, blank=True)
    text_color = models.CharField(max_length=7, default="#FFFFFF")
    text_size = models.IntegerField(default=40)
    created_at = models.DateTimeField(auto_now_add=True)
    views_count = models.IntegerField(default=0)
    
    def increment_views(self):
        self.views_count += 1
        self.save(update_fields=['views_count'])
    
    def get_share_url(self):
        return f"/meme/{self.id}/"

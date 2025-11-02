from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('api/upload/', views.upload_image, name='upload_image'),
    path('api/generate/', views.generate_meme_api, name='generate_meme'),
    path('meme/<int:meme_id>/', views.meme_detail, name='meme_detail'),
    path('random/', views.random_meme, name='random_meme'),
    path('api/random/', views.random_meme_json, name='random_meme_json'),
]
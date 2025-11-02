from django.shortcuts import render, get_object_or_404
from django.views.decorators.csrf import csrf_exempt
from django.core.files.storage import default_storage
from django.http import JsonResponse
from .services import generate_meme
from .models import Meme
import random
import json

def random_meme(request):
    memes = Meme.objects.filter(final_meme__isnull=False)
    
    if not memes.exists():
        return render(request, 'main/no_memes.html')
    
    random_meme = random.choice(memes)
    random_meme.increment_views()
    
    return render(request, 'main/random_meme.html', {
        'meme': random_meme,
        'total_memes': memes.count()
    })

def index(request):
    return render(request, 'main/index.html')

@csrf_exempt
def upload_image(request):
    if request.method == 'POST' and request.FILES.get('image'):
        image = request.FILES['image']
        meme = Meme.objects.create(
            original_image=image,
            title=image.name
        )
        
        return JsonResponse({
            'id': meme.id,
            'image_url': meme.original_image.url,
            'title': meme.title
        })
    
    return JsonResponse({'error': 'No image provided'}, status=400)

@csrf_exempt
def generate_meme_api(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            meme_id = data.get('meme_id')
            top_text = data.get('top_text', '')
            bottom_text = data.get('bottom_text', '')
            text_color = data.get('text_color', '#FFFFFF')
            text_size = int(data.get('text_size', 40))
            meme = Meme.objects.get(id=meme_id)
            
            final_image_path = generate_meme(
                meme.original_image.path,
                top_text,
                bottom_text,
                text_color,
                text_size
            )
            
            meme.final_meme = final_image_path
            meme.top_text = top_text
            meme.bottom_text = bottom_text
            meme.text_color = text_color
            meme.text_size = text_size
            meme.save()
            
            return JsonResponse({
                'success': True,
                'meme_url': meme.final_meme.url,
                'meme_id': meme.id,
                'share_url': meme.get_share_url()
            })
            
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

def random_meme(request):
    memes_with_files = []
    all_memes = Meme.objects.filter(final_meme__isnull=False)
    
    for meme in all_memes:
        try:
            if meme.final_meme and default_storage.exists(meme.final_meme.name):
                memes_with_files.append(meme)
            else:
                print(f"Файл не найден: {meme.final_meme.name}")
        except Exception as e:
            print(f"Ошибка при проверке мема {meme.id}: {e}")
            continue
    
    if not memes_with_files:
        return render(request, 'main/no_memes.html')
    
    random_meme = random.choice(memes_with_files)
    
    return render(request, 'main/random_meme.html', {
        'meme': random_meme,
        'total_memes': len(memes_with_files),
        'total_in_db': all_memes.count()
    })

def random_meme_json(request):
    memes_with_files = []
    all_memes = Meme.objects.filter(final_meme__isnull=False)
    
    for meme in all_memes:
        try:
            if meme.final_meme and default_storage.exists(meme.final_meme.name):
                memes_with_files.append(meme)
        except:
            continue
    
    if not memes_with_files:
        return JsonResponse({'error': 'No valid memes available'}, status=404)
    
    random_meme = random.choice(memes_with_files)
    
    return JsonResponse({
        'id': random_meme.id,
        'title': random_meme.title,
        'image_url': random_meme.final_meme.url,
        'top_text': random_meme.top_text,
        'bottom_text': random_meme.bottom_text,
        'share_url': f"/meme/{random_meme.id}/",
        'random_url': "/random/"
    })

def meme_detail(request, meme_id):
    meme = get_object_or_404(Meme, id=meme_id)
    return render(request, 'main/meme_detail.html', {'meme': meme})
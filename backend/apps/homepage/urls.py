from django.urls import path
from . import views

urlpatterns = [path('homepage/', views.homepage, name='homepage'),
               path('homepage/preview/', views.preview, name='homepage-preview'),
               path('homepage/quiz-result/', views.quiz_result, name='homepage-quiz-result')]

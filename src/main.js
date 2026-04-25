import { fetchImages } from './js/pixabay-api.js';
import { renderGallery } from './js/render-functions.js';
import iziToast from 'izitoast';
import 'izitoast/dist/css/iziToast.min.css';
import SimpleLightbox from 'simplelightbox';
import 'simplelightbox/dist/simple-lightbox.min.css';

let currentPage = 1;
let currentQuery = '';
const perPage = 20; 

const lightbox = new SimpleLightbox('.gallery a', {
  captionsData: 'alt',
  captionDelay: 250,
});

const form = document.querySelector('.search-form');
const gallery = document.querySelector('.gallery');
const btnLoadMore = document.querySelector('.load-more');
const loader = document.querySelector('.loader');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  
  const queryValue = event.currentTarget.elements.query.value.trim();
  
  if (!queryValue) {
    iziToast.warning({ message: 'Lütfen bir arama terimi girin!', position: 'topRight' });
    return;
  }

  currentQuery = queryValue;
  currentPage = 1;
  gallery.innerHTML = '';
  btnLoadMore.classList.add('hidden');
  loader.classList.remove('hidden');

  try {
    const data = await fetchImages(currentQuery, currentPage);
    
    if (data.hits.length === 0) {
      iziToast.error({ 
        message: 'Sorry, there are no images matching your search query. Please try again!', 
        position: 'topRight' 
      });
    } else {
      renderGallery(data.hits, gallery);
      lightbox.refresh();

      // Toplam sayfa hesabı
      const totalPages = Math.ceil(data.totalHits / perPage);
      
      if (totalPages > 1) {
        btnLoadMore.classList.remove('hidden');
      }
    }
  } catch (error) {
    iziToast.error({ message: 'Hata oluştu!', position: 'topRight' });
  } finally {
    loader.classList.add('hidden');
    form.reset();
  }
});

btnLoadMore.addEventListener('click', async () => {
  currentPage += 1;
  
  loader.classList.remove('hidden'); 
  btnLoadMore.classList.add('hidden');

  try {
    const data = await fetchImages(currentQuery, currentPage);
    renderGallery(data.hits, gallery);
    lightbox.refresh();

    const card = document.querySelector('.gallery-item');
    if (card) {
      const cardHeight = card.getBoundingClientRect().height;
      window.scrollBy({
        top: cardHeight * 2,
        behavior: 'smooth',
      });
    }

    const totalPages = Math.ceil(data.totalHits / perPage);
    
    if (currentPage >= totalPages) {
      btnLoadMore.classList.add('hidden');
      // Videonun sonundaki o meşhur mavi uyarı mesajı
      iziToast.info({
        message: "We're sorry, but you've reached the end of search results.",
        position: 'topRight',
        backgroundColor: '#0099FF',
        messageColor: '#FFFFFF',
        iconColor: '#FFFFFF',
        maxWidth: 400
      });
    } else {
      btnLoadMore.classList.remove('hidden');
    }

  } catch (error) {
    iziToast.error({ message: 'Daha fazla yüklenemedi!', position: 'topRight' });
  } finally {
    loader.classList.add('hidden');
  }
});
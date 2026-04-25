import axios from 'axios';

export async function fetchImages(query, page = 1) {
  const API_KEY = '55578328-74d0884fefbae5b2a22013bde';
  const url = 'https://pixabay.com/api/';

  const response = await axios.get(url, {
    params: {
      key: API_KEY,
      q: query,
      image_type: 'photo',
      orientation: 'horizontal',
      safesearch: true,
      page: page,
      per_page: 20,
    },
  });

  return response.data;
}
import axios from 'axios';
const API = axios.create({ baseURL: 'http://localhost:8080/api' });
export const fetchBoards = () => API.get('/boards');
export const createBoard = (board) => API.post('/boards', board);
export const createList = (list) => API.post('/lists', list);
export const updateList = (list) => API.put('/lists', list);
export const createCard = (card) => API.post('/cards', card);
export const updateCard = (card) => API.put('/cards', card);
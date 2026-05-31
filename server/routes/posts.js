const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const auth = require('../middleware/auth');

router.get('/', auth, postController.getPostList);
router.get('/my', auth, postController.getMyPosts);
router.get('/favorites', auth, postController.getMyFavorites);
router.get('/:id', auth, postController.getPostDetail);
router.post('/', auth, postController.createPost);
router.put('/:id', auth, postController.updatePost);
router.delete('/:id', auth, postController.deletePost);
router.post('/:postId/favorite', auth, postController.toggleFavorite);

module.exports = router;

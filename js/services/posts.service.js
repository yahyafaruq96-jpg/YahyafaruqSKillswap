/* ==========================================================
SkillSwap V2
Posts Service (Firestore Integration)
Version: 1.1
========================================================== */

import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { db } from "../firebase/firebase-config.js";

const PostsService = {
  // Create new post
  async createPost(userId, userName, userInitials, content, skillTag = null) {
    try {
      const postData = {
        userId: userId,
        userName: userName,
        userInitials: userInitials,
        content: content,
        skillTag: skillTag,
        likes: 0,
        likedBy: [],
        comments: 0,
        visibility: 'public',
        createdAt: serverTimestamp()
      };

      const postRef = await addDoc(collection(db, "posts"), postData);
      
      return { 
        success: true, 
        postId: postRef.id,
        data: { id: postRef.id, ...postData }
      };
    } catch (error) {
      console.error("Create post error:", error);
      return { success: false, error: error.message };
    }
  },

  // Create post from data object (with photo, location, skill)
  async createPostFromData(postData) {
    try {
      const postDataWithTimestamp = {
        ...postData,
        createdAt: serverTimestamp()
      };

      const postRef = await addDoc(collection(db, "posts"), postDataWithTimestamp);
      
      return { 
        success: true, 
        postId: postRef.id,
        data: { id: postRef.id, ...postData }
      };
    } catch (error) {
      console.error("Create post error:", error);
      return { success: false, error: error.message };
    }
  },

  // Get all posts (real-time)
  getPosts(callback) {
    try {
      const postsQuery = query(
        collection(db, "posts"),
        orderBy("createdAt", "desc")
      );

      const unsubscribe = onSnapshot(postsQuery, (snapshot) => {
        const posts = [];
        snapshot.forEach(doc => {
          posts.push({ id: doc.id, ...doc.data() });
        });
        callback(posts);
      });

      return unsubscribe;
    } catch (error) {
      console.error("Get posts error:", error);
      return null;
    }
  },

  // Get posts by user
  getUserPosts(userId, callback) {
    try {
      const postsQuery = query(
        collection(db, "posts"),
        where("userId", "==", userId),
        orderBy("createdAt", "desc")
      );

      const unsubscribe = onSnapshot(postsQuery, (snapshot) => {
        const posts = [];
        snapshot.forEach(doc => {
          posts.push({ id: doc.id, ...doc.data() });
        });
        callback(posts);
      });

      return unsubscribe;
    } catch (error) {
      console.error("Get user posts error:", error);
      return null;
    }
  },

  // Like/unlike post
  async toggleLike(postId, userId) {
    try {
      const postRef = doc(db, "posts", postId);
      const postSnap = await getDocs(query(collection(db, "posts"), where("__name__", "==", postId)));
      
      if (postSnap.empty) {
        return { success: false, error: "Post not found" };
      }

      const postData = postSnap.docs[0].data();
      const likedBy = postData.likedBy || [];
      const isLiked = likedBy.includes(userId);

      if (isLiked) {
        await updateDoc(postRef, {
          likes: postData.likes - 1,
          likedBy: likedBy.filter(id => id !== userId)
        });
        return { success: true, liked: false };
      } else {
        await updateDoc(postRef, {
          likes: postData.likes + 1,
          likedBy: [...likedBy, userId]
        });
        return { success: true, liked: true };
      }
    } catch (error) {
      console.error("Toggle like error:", error);
      return { success: false, error: error.message };
    }
  },

  // Delete post
  async deletePost(postId) {
    try {
      await deleteDoc(doc(db, "posts", postId));
      return { success: true };
    } catch (error) {
      console.error("Delete post error:", error);
      return { success: false, error: error.message };
    }
  },

  // Format timestamp
  formatTimestamp(timestamp) {
    if (!timestamp) return 'Just now';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  }
};

export default PostsService;
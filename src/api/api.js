import axios from 'axios';
const API = axios.create({ baseURL: 'https://stonediscoveruk-apibackend.onrender.com/api' });

//Get all galleries
export const fetchGalleries = () => API.get('/getgalleries');
//Create a gallery
export const createGallery = (newGallery) => API.post('/creategalleries', newGallery);

// delete a gallery
export const deleteImage = (galleryId, imageIndex) => API.delete(`/deletegalleryproduct/${galleryId}/images/${imageIndex}`);
 
//create blog category
export const createCategory = (newCategory) => API.post('/createcategory',newCategory);
export const fetchCategories = () => API.get('/getcategories');
export const deleteCategory = (id) => API.delete(`/deletecategory/${id}`)
export const updateCategory = (id, updatedCategory) => API.patch(`/updatecategory/${id}`, updatedCategory);


//create blog with auth user token and formdata

export const createBlogPost = (token, newBlog) => {
    return API.post('/blog/blogpostcreate', newBlog, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  };


//get all blog posts with auth user

export const BlogPosts = (token) => { 
    return API.get('/blog/getposts', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  };


 
export const deleteBlogPost = (id) => API.delete(`/blog/deleteblogpostbyId/${id}`)


//update blog post with auth token ,updated blog post and id

export const updateBlogPost = (token, id, updatedBlog) => {
  console.log(token);
    return API.patch(`/blog/updateblogpost/${id}`, updatedBlog, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  };

export const fetchBlogPostById = (id) => API.get(`/blog/getblogpostbyId/${id}`);



//user Authentication
export const fetchUsers = () => API.get('/auth/getusers');
export const createUser = (newUser) => API.post('/auth/createuser', newUser);
export const updateUser = (updatedUser) => API.post(`/auth/updateuser`, updatedUser);
export const deleteUser = (id) => API.delete(`/auth/deleteuser/${id}`);
export const userLogin = (user) => API.post('/auth/login', user);
export const forgotPassword = (userData) => API.post('/auth/forgot-password', userData);
export const ResetPassword = (userData) => API.post('/auth/reset-password', userData);

export const getUserProfile = async (token) => {
    try {
      const response = API.get('/auth/userdetails', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response;
    } catch (error) {
      console.error('Error fetching user:', error);
      throw error;   
  
    }
  };

  export const updateUserProfile = async (token, userData) => {
    console.log(userData);
    try {
      const response = API.put('/auth/updateuserdetails', userData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;   
    }
  };

  //update password
export const changePassword = async (token,userData) => {
  try {
    const response = API.put('/auth/changePassword', userData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response;
  } catch (error) {
    console.error('Error updating password:', error);
    throw error;   
  }
};


//Method For Product Category
 
export const fetchProductCategories = () => API.get('/productcategory/getproductcategories');
export const deleteProductCategory = (id) => API.delete(`/productcategory/deleteproductcategory/${id}`)
export const updateProductCategory = (id, updatedProductCategory) => API.patch(`/productcategory/updateproductcategory/${id}`, updatedProductCategory);
export const fetchProductCategoryById = (id) => API.get(`/productcategory/getproductcategorybyId/${id}`);
export const updateProductCategoryStatus = (id, status) => API.patch(`/productcategory/updateproductcategorystatus/${id}`, { status });
 

//method for create cateory with auth token and formdata
export const createProductCategory = async (token, newCategory) => {
  try {
    const response = await API.post('/productcategory/createproductcategory', newCategory, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response;
  } catch (error) {
    console.error('Error creating category:', error);
    throw error;
  }
};


//Method for Product

export const fetchProducts = () => API.get('/product/getproducts');
export const deleteProduct = (id) => API.delete(`/product/deleteproduct/${id}`)

export const fetchProductById = (id) => API.get(`/product/getproductbyId/${id}`);
export const updateProductStatus = (id, status) => API.patch(`/product/updateproductstatus/${id}`, { status });
export const createProduct = async (token, newProduct) => {
  try {
    const response = await API.post('/product/createproduct', newProduct, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response;
  } catch (error) {
    console.error('Error creating product:', error);
    throw error;
  }
};
export const fetchProductByCategory = (categoryId) => API.get(`/product/getproductbycategory/${categoryId}`);

//Product Noindex method
export const updateProductNoIndex = (id, noIndex) => API.put(`/product/productnoindex/${id}`, {noIndex});


//method to update product with auth token and formdata 

export const updateProduct = async (token, id, updatedProduct) => {
  try {
    const response = await API.patch(`/product/updateproduct/${id}`, updatedProduct, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response;
  }
  catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
};

//method to transfer blog post author to another user with auth token and formdata

export const transferBlogAuthor = async (postId, newAuthorId,token) => {
  try {
    const response = await API.patch(`/blog/transferblogpostauthor/${postId}`, { newAuthorId }, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response;
  } catch (error) {
    console.error('Error transferring blog post author:', error);
    throw error;
  };
};

// product gallery section routhe method

export const fetchProductGalleries = () => API.get('/productgallery/getproductgalleries');

export const createProductGallery = (newGallery) => API.post('/productgallery/createprodyctgalleries', newGallery);

export const deleteProductImage = (galleryId, imageIndex) => API.delete(`/productgallery/deletegalleryproduct/${galleryId}/images/${imageIndex}`);


// locationPage Api method

export const fetchLocations = () => API.get('/locations/getlocations');

export const createLocationPage = async (token, formData) => {
  try {
    const response = await API.post('/locations/create', formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    });

    return response;
  } catch (error) {
    console.error('Error creating location:', error);
    throw error;
  }
};

export const getSingleLocation = async (token, id) => {
  return API.get(`/locations/edit/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const editLocationPage = async (token, id, formData) => {
  return API.put(`/locations/update/${id}`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const statusLocationPage = (pageId,status) => API.patch(`/locations/status/${pageId}`,status);

export const deleteLocationPage = (pageId) => API.delete(`/locations/delete/${pageId}`);

//Brass Memorial Urns

export const fetchBrassMemorialUrnsGalleries = () => API.get('/productbrassgalleries/getproductbrassgalleries');

export const createBrassMemorialUrnsGallery = (newGallery) => API.post('/productbrassgalleries/createproductbrassgalleries', newGallery);

export const deleteBrassMemorialUrnsImage = (galleryId, imageIndex) => API.delete(`/productbrassgalleries/deletegallerybrassproduct/${galleryId}/images/${imageIndex}`);











import React from 'react'

const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))

//gallery
const Gallery = React.lazy(() => import('./views/gallery/all_gallery'))
const ProductGallery = React.lazy(() => import('./views/gallery/product_gallery'))
const BrassMemorialUrnsGallery = React.lazy(() => import('./views/gallery/brassmemorialurns'))

//blog
const BlogPostList = React.lazy(() => import('./views/blogs/blog_postlist'))
const BlogPostCreate = React.lazy(() => import('./views/blogs/create_blogpost'))
const BlogPostEdit = React.lazy(() => import('./views/blogs/update_blogpost'))
const BlogCategoryList = React.lazy(() => import('./views/blogs/blog_categories'))

//user
const UserProfile = React.lazy(() => import('./views/users/profile'))
const ChangePassword = React.lazy(() => import('./views/users/changepassword'))


//user
const UserList = React.lazy(() => import('./views/users/all_user'))


//productCategory 
const ProductCategoryList = React.lazy(() => import('./views/products/all_categories'))
const ProductCategoryCreate = React.lazy(() => import('./views/products/add_new_category'))
const ProductCategoryEdit = React.lazy(() => import('./views/products/edit_category'))

//Product
const ProductList = React.lazy(() => import('./views/products/all_products'))
const ProductCreate = React.lazy(() => import('./views/products/add_new_product'))
const ProductEdit = React.lazy(() => import('./views/products/edit_product'))

//Location
const LocationList = React.lazy(() => import('./views/locations/all_locations'))
const LocationCreate = React.lazy(() => import('./views/locations/add_new_location'))
const LocationEdit = React.lazy(() => import('./views/locations/edit_location'))



import PrivateRoute from './PrivateRoute';
import { element } from 'prop-types'

const routes = [
  { path: '/dashboard', name: 'Dashboard', element: <PrivateRoute element={Dashboard} allowedRoles={['superAdmin','seo-expert','content-writer']} /> },
  { path: '/all-gallery', name: 'Gallery', element: <PrivateRoute element={Gallery} allowedRoles={['superAdmin','seo-expert','content-writer']} /> },
  { path: 'product-gallery', name:'Product Gallery',element:<PrivateRoute element={ProductGallery} allowedRoles={['superAdmin','seo-expert','content-writer']} />},
  {
    path: 'brass-memorial-urns-gallery',
    name: 'Brass Memorial',
    element: <PrivateRoute element={BrassMemorialUrnsGallery} allowedRoles={['superAdmin','seo-expert','content-writer']} />
  },
  { path: '/all-blogs', name: 'Blog Posts', element: <PrivateRoute element={BlogPostList} allowedRoles={['superAdmin','seo-expert','content-writer']} /> },
  { path: '/blog-post/create', name: 'Create Blog Post', element: <PrivateRoute element={BlogPostCreate} allowedRoles={['superAdmin','seo-expert','content-writer']} /> },
  { path: '/blog-post/update/:id', name: 'Edit Blog Post', element: <PrivateRoute element={BlogPostEdit} allowedRoles={['superAdmin','seo-expert','content-writer']} /> },
  { path: '/all-categories', name: 'Blog Categories', element: <PrivateRoute element={BlogCategoryList} allowedRoles={['superAdmin','seo-expert','content-writer']} /> },
  { path: '/all-users', name: 'Users', element: <PrivateRoute element={UserList} allowedRoles={['superAdmin']} /> },
  { path: '/user-profile', name: 'User Profile', element: <PrivateRoute element={UserProfile} allowedRoles={['superAdmin','seo-expert','content-writer']} /> },
  { path: '/user-change-password', name: 'User Change Password', element: <PrivateRoute element={ChangePassword} allowedRoles={['superAdmin','seo-expert','content-writer']} /> },

  { path: '/product-categories', name: 'Product Categories', element: <PrivateRoute element={ProductCategoryList} allowedRoles={['superAdmin','seo-expert','content-writer']} /> },

  { path: '/create-product-category', name: 'Create Product Category', element: <PrivateRoute element={ProductCategoryCreate} allowedRoles={['superAdmin','seo-expert','content-writer']} /> },
  { path: '/update-product-category/:id', name: 'Edit Product Category', element: <PrivateRoute element={ProductCategoryEdit} allowedRoles={['superAdmin','seo-expert','content-writer']} /> },
  { path: '/products', name: 'Products', element: <PrivateRoute element={ProductList} allowedRoles={['superAdmin','seo-expert','content-writer']} /> },
  { path: '/create-product', name: 'Create Product', element: <PrivateRoute element={ProductCreate} allowedRoles={['superAdmin','seo-expert','content-writer']} /> },
  { path: '/update-product/:id', name: 'Edit Product', element: <PrivateRoute element={ProductEdit} allowedRoles={['superAdmin','seo-expert','content-writer']} /> },
  { path: '/locations', name: 'Locations', element: <PrivateRoute element={LocationList} allowedRoles={['superAdmin','seo-expert','content-writer']} /> },
  { path: '/create-location', name: 'Create Location', element: <PrivateRoute element={LocationCreate} allowedRoles={['superAdmin','seo-expert','content-writer']} /> },
  { path: '/update-location/:id', name: 'Edit Location', element: <PrivateRoute element={LocationEdit} allowedRoles={['superAdmin','seo-expert','content-writer']} /> },
]

export default routes

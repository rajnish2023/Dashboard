import React from 'react'
import CIcon from '@coreui/icons-react'
import {
   
  cilList,
  cilSpeedometer,
  cilDescription,
  cilGroup,
  cilCloudUpload,
  cilBasket,
  cilCart,
  cilSatelite 
} from '@coreui/icons'
import { CNavGroup, CNavItem, CNavTitle } from '@coreui/react'

const _nav = [
  {
    component: CNavItem,
    name: 'Dashboard',
    to: '/dashboard',
    icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
  },
  {
    component: CNavTitle,
    name: 'Gallery',
  },
  {
    component: CNavItem,
    name: 'Uploaded Files',
    to: '/all-gallery',
    icon: <CIcon icon={cilCloudUpload} customClassName="nav-icon" />,
  },

  {
    component: CNavItem,
    name: 'Product Gallery',
    to: '/product-gallery',
    icon: <CIcon icon={cilSatelite } customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Brass Memorial Urn',
    to: '/brass-memorial-urns-gallery',
    icon: <CIcon icon={cilSatelite } customClassName="nav-icon" />,
  },

  {
    component: CNavTitle,
    name: 'Blog Management',
  },
  {
    component: CNavGroup,
    name: 'Blog Posts',
    to: '/all-blogs',
    icon: <CIcon icon={cilDescription} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: 'All Blogs',
        to: '/all-blogs',
      },
      {
        component: CNavItem,
        name: 'Create Blog',
        to: '/blog-post/create',
      },
       
    ],
  },
  {
    component: CNavGroup,
    name: 'Blog Category',
    to: '/all-categories',
    icon: <CIcon icon={cilList} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: 'All Categories',
        to: '/all-categories',
      },
      
    ],
  },

  {
    component: CNavTitle,
    name: 'Product Management',
  },
  {
    component: CNavGroup,
    name: 'Categories',
    to: '/product-categories',
    icon: <CIcon icon={cilBasket} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: 'All Categories',
        to: '/product-categories',
      },
      {
        component: CNavItem,
        name: 'Create New',
        to: '/create-product-category',
      },
       
    ],
  },
  {
    component: CNavGroup,
    name: 'Products',
    to: '/prouducts',
    icon: <CIcon icon={cilCart} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: 'All Products',
        to: '/products',
      },
      {
        component: CNavItem,
        name: 'Create New',
        to: '/create-product',
      },
      
    ],
  },
    {
    component: CNavGroup,
    name: 'Locations',
    to: '/locations',
    icon: <CIcon icon={cilList} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: 'All Locations',
        to: '/locations',
      },
      {
        component: CNavItem,
        name: 'Create New',
        to: '/create-location',
      },
       
    ],
  },






























  
  {
    component: CNavTitle,
    name: 'User Management',
    showForRoles: ['superAdmin'],
  },
  {
    component: CNavGroup,
    name: 'Users',
    icon: <CIcon icon={cilGroup} customClassName="nav-icon" />,
    showForRoles: ['superAdmin'],
    items: [
      {
        component: CNavItem,
        name: 'View Users',
        to: '/all-users',
      },
    ],
  },
  
]

export default _nav

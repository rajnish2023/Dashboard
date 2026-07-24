import React, { useState, useEffect } from 'react';
import {
  CCol, CRow, CInputGroup, CFormInput, CTable,
  CTableBody, CTableDataCell, CTableHead, CTableHeaderCell,
  CTableRow, CSpinner, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CFormSwitch
} from '@coreui/react';
import {
  fetchProducts, deleteProduct, updateProductStatus,updateProductNoIndex
} from '../../api/api';

import './productstyle.css';

const ProductManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  const APP_URL = 'https://stonediscoveruk-apibackend.onrender.com';

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const response = await fetchProducts();
      const data = Array.isArray(response.data.data) ? response.data.data : [];
      // Sort descending (newest first) by default on the frontend
      const sortedProducts = [...data].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      setProducts(sortedProducts);
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;
    try {
      await deleteProduct(productToDelete._id);
      setProducts(products.filter(prod => prod._id !== productToDelete._id));
    } catch (error) {
      console.error('Error deleting product:', error);
    } finally {
      setDeleteModalVisible(false);
      setProductToDelete(null);
    }
  };

  const handleToggleStatus = async (product) => {
    const updatedStatus = product.status === 'active' ? 'inactive' : 'active';
    // Optimistic update
    setProducts(prev =>
      prev.map(prod =>
        prod._id === product._id ? { ...prod, status: updatedStatus } : prod
      )
    );

    try {
      await updateProductStatus(product._id, updatedStatus);
    } catch (error) {
      console.error('Failed to update status:', error);
      // Revert on failure
      setProducts(prev =>
        prev.map(prod =>
          prod._id === product._id ? { ...prod, status: product.status } : prod
        )
      );
    }
  };

  const handleToggleNoIndex = async (product) => {
    const updatedValue = !product.noIndex;
    // Optimistic update
    setProducts(prev =>
      prev.map(prod =>
        prod._id === product._id ? { ...prod, noIndex: updatedValue } : prod
      )
    );

    try {
      await updateProductNoIndex(product._id, updatedValue);
    } catch (error) {
      console.error('Failed to update noindex:', error);
      // Revert on failure
      setProducts(prev =>
        prev.map(prod =>
          prod._id === product._id ? { ...prod, noIndex: product.noIndex } : prod
        )
      );
    }
  };

  const filteredProducts = products.filter((product) =>
    (product.title ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (product.sku ?? '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      {loading && (
        <div className="loading-overlay">
          <div className="loading-content">
            <CSpinner color="primary" size="lg" />
            <p>Please wait, your request is processing...</p>
          </div>
        </div>
      )}

      <CRow className="mb-3">
        <CCol xs={6}>
          <a href="/create-product" className="btn btn-primary">+ Add Product</a>
        </CCol>
        <CCol xs={6} className="d-flex justify-content-end">
          <CInputGroup>
            <CFormInput
              placeholder="Search product..."
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </CInputGroup>
        </CCol>
      </CRow>

      <CTable striped hover>
        <CTableHead>
          <CTableRow>
            <CTableHeaderCell>#</CTableHeaderCell>
            <CTableHeaderCell>Title</CTableHeaderCell>
            <CTableHeaderCell>SKU</CTableHeaderCell>
            <CTableHeaderCell>Category</CTableHeaderCell>
            <CTableHeaderCell>Status</CTableHeaderCell>
            <CTableHeaderCell>No Index</CTableHeaderCell>
            <CTableHeaderCell>Action</CTableHeaderCell>
          </CTableRow>
        </CTableHead>
        <CTableBody>
          {filteredProducts.map((prod, index) => (
            <CTableRow key={prod._id}>
              <CTableHeaderCell>{index + 1}</CTableHeaderCell>
              <CTableDataCell>{prod.title}</CTableDataCell>
              <CTableDataCell>{prod.sku}</CTableDataCell>
              <CTableDataCell>
                {prod.category?.title || 'No Category'}
                {prod.subcategory?.title ? ` > ${prod.subcategory.title}` : ''}
              </CTableDataCell>
              <CTableDataCell>
                <CFormSwitch
                  id={`status-switch-${prod._id}`}
                  checked={prod.status === 'active'}
                  onChange={() => handleToggleStatus(prod)}
                  color="primary"
                />
              </CTableDataCell>
              <CTableDataCell>
              <CFormSwitch
                id={`noindex-switch-${prod._id}`}
                checked={prod.noIndex === true}
                onChange={() => handleToggleNoIndex(prod)}
                color="warning"
              />
              </CTableDataCell>
              <CTableDataCell>
                <div className="d-flex gap-2">
                  <CButton href={`/update-product/${prod._id}`} color="primary" variant="outline">Edit</CButton>
                  <CButton onClick={() => handleDeleteClick(prod)} color="danger" variant="outline">Delete</CButton>
                </div>
              </CTableDataCell>
            </CTableRow>
          ))}
        </CTableBody>
      </CTable>

      {/* Delete Confirmation Modal */}
      <CModal visible={deleteModalVisible} onClose={() => setDeleteModalVisible(false)}>
        <CModalHeader>
          <CModalTitle>Confirm Deletion</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Are you sure you want to delete product "<strong>{productToDelete?.title}</strong>"?
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setDeleteModalVisible(false)}>Cancel</CButton>
          <CButton color="danger" onClick={confirmDelete}>Delete</CButton>
        </CModalFooter>
      </CModal>
    </>
  );
};

export default ProductManagement;

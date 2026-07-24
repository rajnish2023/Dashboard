import React, { useState, useEffect } from 'react';
import {
  CCol,
  CRow,
  CInputGroup,
  CFormInput,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CSpinner,
  CButton,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CFormSwitch
} from '@coreui/react';
import {
  fetchProductCategories,
  deleteProductCategory,
  updateProductCategoryStatus
} from '../../api/api';

import './productstyle.css';

const ProductCategory = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  const APP_URL = 'https://stonediscoveruk-apibackend.onrender.com';

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const response = await fetchProductCategories();
      setCategories(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleDeleteClick = (category) => {
    setCategoryToDelete(category);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!categoryToDelete) return;
    try {
      await deleteProductCategory(categoryToDelete._id);
      setCategories(categories.filter(cat => cat._id !== categoryToDelete._id));
    } catch (error) {
      console.error('Error deleting category:', error);
    } finally {
      setDeleteModalVisible(false);
      setCategoryToDelete(null);
    }
  };

  const handleToggleStatus = async (category) => {
    const updatedStatus = category.status === 'active' ? 'inactive' : 'active';
    // Optimistic update
    setCategories(prev =>
      prev.map(cat =>
        cat._id === category._id ? { ...cat, status: updatedStatus } : cat
      )
    );

    try {
      await updateProductCategoryStatus(category._id, updatedStatus);
    } catch (error) {
      console.error('Failed to update status:', error);
      // Revert on failure
      setCategories(prev =>
        prev.map(cat =>
          cat._id === category._id ? { ...cat, status: category.status } : cat
        )
      );
    }
  };

  const filteredCategories = categories.filter((category) =>
    (category.title ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (category.slug ?? '').toLowerCase().includes(searchTerm.toLowerCase())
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
          <a href="/create-product-category" className="btn btn-primary">+ Add Product Category</a>
        </CCol>
        <CCol xs={6} className="d-flex justify-content-end">
          <CInputGroup>
            <CFormInput
              placeholder="Search category..."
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
            <CTableHeaderCell>Parent Category</CTableHeaderCell>
            <CTableHeaderCell>Image</CTableHeaderCell>
            <CTableHeaderCell>Status</CTableHeaderCell>
            <CTableHeaderCell>Action</CTableHeaderCell>
          </CTableRow>
        </CTableHead>
        <CTableBody>
          {filteredCategories.map((cat, index) => (
            <CTableRow key={cat._id}>
              <CTableHeaderCell>{index + 1}</CTableHeaderCell>
              <CTableDataCell>{cat.title}</CTableDataCell>
              <CTableDataCell>{cat.parent ? cat.parent.title : 'None'}</CTableDataCell>
              <CTableDataCell>
                <img
                  src={`${APP_URL}/uploads/${cat.image}`}
                  alt="Category"
                  style={{ width: '80px', height: 'auto', borderRadius: '6px' }}
                />
              </CTableDataCell>
              <CTableDataCell>
                <CFormSwitch
                  id={`status-switch-${cat._id}`}
                  checked={cat.status === 'active'}
                  onChange={() => handleToggleStatus(cat)}
                  color="primary"
                 
                />
              </CTableDataCell>
              <CTableDataCell>
                <div className="d-flex gap-2">
                  <CButton href={`/update-product-category/${cat._id}`} color="primary" variant="outline">Edit</CButton>
                  <CButton onClick={() => handleDeleteClick(cat)} color="danger" variant="outline">Delete</CButton>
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
          Are you sure you want to delete category "<strong>{categoryToDelete?.title}</strong>"?
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setDeleteModalVisible(false)}>Cancel</CButton>
          <CButton color="danger" onClick={confirmDelete}>Delete</CButton>
        </CModalFooter>
      </CModal>
    </>
  );
};

export default ProductCategory;

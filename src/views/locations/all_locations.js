import React, { useEffect, useState } from 'react'
import {
  CButton,
  CCol,
  CFormInput,
  CFormSwitch,
  CInputGroup,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CRow,
  CSpinner,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CToast,
  CToastBody,
  CToastClose,
  CToaster,
} from '@coreui/react'

import {
  fetchLocations,
  statusLocationPage,
  deleteLocationPage,
} from '../../api/api'

const normalizeLocations = (response) => {
  const payload = response?.data

  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.locations)) return payload.locations

  return []
}

const LocationManagement = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(false)
  const [deleteModalVisible, setDeleteModalVisible] = useState(false)
  const [locationToDelete, setLocationToDelete] = useState(null)
 
  const [toast, setToast] = useState(0)
  const [toastMessage, setToastMessage] = useState('')
  const [toastColor, setToastColor] = useState('success')

  useEffect(() => {
    loadLocations()
  }, [])

  const showToast = (message, color = 'success') => {
    setToastMessage(message)
    setToastColor(color)
    setToast((prev) => prev + 1)
  }

  const loadLocations = async () => {
    setLoading(true)

    try {
      const response = await fetchLocations()
      setLocations(normalizeLocations(response))
    } catch (error) {
      console.error('Error fetching locations:', error)
      setLocations([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value)
  }

  const handleDeleteClick = (location) => {
    setLocationToDelete(location)
    setDeleteModalVisible(true)
  }

 
  const confirmDelete = async () => {
    if (!locationToDelete) return

    setLoading(true)

    try {
      await deleteLocationPage(locationToDelete._id)

      setLocations((prev) =>
        prev.filter((item) => item._id !== locationToDelete._id),
      )
 
      showToast('Location deleted successfully!', 'success')
    } catch (error) {
      console.error('Error deleting location:', error)
  
      showToast('Failed to delete location!', 'danger')
    } finally {
      setLoading(false)
      setDeleteModalVisible(false)
      setLocationToDelete(null)
    }
  }
 
  const handleToggleStatus = async (location) => {
    const updatedStatus =
      location.status === 'active' ? 'inactive' : 'active'

    try {
      setLocations((prev) =>
        prev.map((item) =>
          item._id === location._id
            ? { ...item, status: updatedStatus }
            : item,
        ),
      )

      await statusLocationPage(location._id, {
        status: updatedStatus,
      })
 
      showToast(
        `Location ${
          updatedStatus === 'active' ? 'activated' : 'deactivated'
        } successfully!`,
        'success',
      )
    } catch (error) {
      console.error('Error updating status:', error)
 
      setLocations((prev) =>
        prev.map((item) =>
          item._id === location._id
            ? { ...item, status: location.status }
            : item,
        ),
      )
 
      showToast('Failed to update status!', 'danger')
    }
  }

  const filteredLocations = locations.filter(
    (location) =>
      (location.title ?? '')
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (location.slug ?? '')
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (location.metaTitle ?? '')
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
  )

  return (
    <>
    
      <CToaster placement="top-end">
        {toast > 0 && (
          <CToast
            key={toast}
            visible={true}
            autohide={true}
            delay={3000}
            color={toastColor}
            className="text-white align-items-center"
          >
            <div className="d-flex">
              <CToastBody>{toastMessage}</CToastBody>
              <CToastClose className="me-2 m-auto" white />
            </div>
          </CToast>
        )}
      </CToaster>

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
          <a href="/create-location" className="btn btn-primary">
            + Add Location
          </a>
        </CCol>

        <CCol xs={6} className="d-flex justify-content-end">
          <CInputGroup>
            <CFormInput
              placeholder="Search location..."
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </CInputGroup>
        </CCol>
      </CRow>

      <CTable striped hover responsive>
        <CTableHead>
          <CTableRow>
            <CTableHeaderCell>#</CTableHeaderCell>
            <CTableHeaderCell>Location Name</CTableHeaderCell>
            <CTableHeaderCell>Status</CTableHeaderCell>
            <CTableHeaderCell>Action</CTableHeaderCell>
          </CTableRow>
        </CTableHead>

        <CTableBody>
          {filteredLocations.length > 0 ? (
            filteredLocations.map((location, index) => (
              <CTableRow key={location._id || index}>
                <CTableHeaderCell>{index + 1}</CTableHeaderCell>

                <CTableDataCell>
                  {location.title || 'N/A'}
                </CTableDataCell>

                <CTableDataCell>
                  <CFormSwitch
                    id={`location-status-${location._id || index}`}
                    checked={location.status === 'active'}
                    onChange={() => handleToggleStatus(location)}
                    color="primary"
                  />
                </CTableDataCell>

                <CTableDataCell>
                  <CButton
                    href={`/update-location/${location._id}`}
                    className="mx-2"
                    color="primary"
                    variant="outline"
                  >
                    Edit
                  </CButton>

                  <CButton
                    onClick={() => handleDeleteClick(location)}
                    color="danger"
                    variant="outline"
                  >
                    Delete
                  </CButton>
                </CTableDataCell>
              </CTableRow>
            ))
          ) : (
            <CTableRow>
              <CTableDataCell colSpan={7} className="text-center py-4">
                No locations found.
              </CTableDataCell>
            </CTableRow>
          )}
        </CTableBody>
      </CTable>

      <CModal
        visible={deleteModalVisible}
        onClose={() => setDeleteModalVisible(false)}
      >
        <CModalHeader>
          <CModalTitle>Confirm Deletion</CModalTitle>
        </CModalHeader>

        <CModalBody>
          Are you sure you want to delete location{' '}
          <strong>{locationToDelete?.title}</strong>?
        </CModalBody>

        <CModalFooter>
          <CButton
            color="secondary"
            onClick={() => setDeleteModalVisible(false)}
          >
            Cancel
          </CButton>

          <CButton color="danger" onClick={confirmDelete}>
            Delete
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default LocationManagement
import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { fetchBrassMemorialUrnsGalleries, createBrassMemorialUrnsGallery, deleteBrassMemorialUrnsImage  } from '../../api/api';
import {
  CRow,
  CCol,
  CDropdown,
  CDropdownMenu,
  CDropdownItem,
  CDropdownToggle,
  CCard,
  CCardImage,
  CButton,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CFormInput,
  CFormLabel,
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import {
  cilOptions,
  cilCloudUpload,
  cilCloudDownload,
  cilTrash,
  cilImage,
  cilCopy,
  cilCheckAlt,
} from '@coreui/icons';
import './gallery.css';

const Gallery = ({ className }) => {
  const [modalVisible, setModalVisible]   = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [dragging, setDragging]           = useState(false);
  const [galleries, setGalleries]         = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState(null);
  const [uploading, setUploading]         = useState(false);
  const [deleteTarget, setDeleteTarget]   = useState(null);
  const [deleting, setDeleting]           = useState(false);

  // ── Bulk-download state ──────────────────────────────────────────────────────
  const [selectMode, setSelectMode]             = useState(false);
  const [checkedKeys, setCheckedKeys]           = useState(new Set());
  const [downloading, setDownloading]           = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);

  const fileInputRef = useRef(null);
  const APP_URL = 'https://stonediscoveruk-apibackend.onrender.com';

  useEffect(() => { loadGalleries(); }, []);
  const allImages = galleries.flatMap((gallery) =>
    gallery.images.map((image, index) => ({
      key:        `${gallery._id}-${index}`,
      galleryId:  gallery._id,
      imageIndex: index,
      filename:   image,
      url:        `${APP_URL}/uploads/${image}`,
      alt:        gallery.alts?.[index]   || '',
      title:      gallery.titles?.[index] || '',
    }))
  );
  const totalImages = allImages.length;

  const loadGalleries = async () => {
    setLoading(true);
    try {
      const response = await fetchBrassMemorialUrnsGalleries();
      setGalleries(response.data);
    } catch (err) {
      console.error('Error fetching galleries:', err);
      setError('Failed to load galleries');
    } finally {
      setLoading(false);
    }
  };

  const toggleSelectMode = () => { setSelectMode((p) => !p); setCheckedKeys(new Set()); };
  const toggleCheck      = (key) => setCheckedKeys((prev) => { const n = new Set(prev); n.has(key) ? n.delete(key) : n.add(key); return n; });
  const selectAll        = () => setCheckedKeys(new Set(allImages.map((i) => i.key)));
  const deselectAll      = () => setCheckedKeys(new Set());
  const isAllSelected    = checkedKeys.size === totalImages && totalImages > 0;

 
  const handleBulkDownload = async () => {
    const targets = allImages.filter((img) => checkedKeys.has(img.key));
    if (!targets.length) return;
    setDownloading(true);
    setDownloadProgress(0);
    try {
      const zip    = new JSZip();
      const folder = zip.folder('gallery-images');
      for (let i = 0; i < targets.length; i++) {
        const blob = await fetch(targets[i].url).then((r) => r.blob());
        folder.file(targets[i].filename, blob);
        setDownloadProgress(Math.round(((i + 1) / targets.length) * 100));
      }
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      saveAs(zipBlob, `gallery-${Date.now()}.zip`);
      setSelectMode(false);
      setCheckedKeys(new Set());
    } catch (err) {
      console.error('Download error:', err);
      alert('Failed to download images. Please try again.');
    } finally {
      setDownloading(false);
      setDownloadProgress(0);
    }
  };

 
  const handleSingleDownload = async (url, filename) => {
    try {
      const blob = await fetch(url).then((r) => r.blob());
      saveAs(blob, filename);
    } catch { alert('Failed to download image.'); }
  };


  const handleCopyImageLink = (link) => {
    navigator.clipboard.writeText(link);
    alert('Image link copied to clipboard');
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteBrassMemorialUrnsImage(deleteTarget.galleryId, deleteTarget.imageIndex);
      setDeleteTarget(null);
      await loadGalleries();
    } catch (err) {
      alert('Error deleting image');
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  const mergeFiles = (newFiles) => {
    const items = Array.from(newFiles).map((file) => ({ file, preview: URL.createObjectURL(file), alt: '', title: '' }));
    setSelectedFiles((prev) => {
      const existing = new Set(prev.map((f) => `${f.file.name}-${f.file.size}`));
      return [...prev, ...items.filter((i) => !existing.has(`${i.file.name}-${i.file.size}`))];
    });
  };

  const handleFileChange  = (e) => mergeFiles(e.target.files);
  const handleDragOver    = (e) => { e.preventDefault(); setDragging(true); };
  const handleDragLeave   = () => setDragging(false);
  const handleDrop        = (e) => { e.preventDefault(); setDragging(false); mergeFiles(e.dataTransfer.files); };

  const handleRemoveFile  = (index) => {
    setSelectedFiles((prev) => { const u = [...prev]; URL.revokeObjectURL(u[index].preview); u.splice(index, 1); return u; });
  };

  const handleMetaChange  = (index, field, value) => {
    setSelectedFiles((prev) => { const u = [...prev]; u[index] = { ...u[index], [field]: value }; return u; });
  };

  const handleUpload = async () => {
    if (!selectedFiles.length) { alert('Please select at least one image.'); return; }
    setUploading(true);
    try {
      const formData = new FormData();
      selectedFiles.forEach(({ file, alt, title }) => {
        formData.append('files',   file);
        formData.append('alts',    alt   || '');
        formData.append('titles',  title || '');
      });
      await createBrassMemorialUrnsGallery(formData);
      alert('Gallery uploaded successfully');
      setModalVisible(false);
      setSelectedFiles([]);
      await loadGalleries();
    } catch (err) {
      alert('Error uploading gallery');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleCloseModal = () => {
    if (!uploading) { selectedFiles.forEach((f) => URL.revokeObjectURL(f.preview)); setSelectedFiles([]); setModalVisible(false); }
  };

 
  return (
    <div className="gallery-wrapper">

      {/* Header */}
      <div className="gallery-header">
        <div>
          <h4 className="gallery-title">Media Gallery</h4>
          <p className="gallery-subtitle">{totalImages} image{totalImages !== 1 ? 's' : ''}</p>
        </div>
        <div className="gallery-header-actions">
          {totalImages > 0 && (
            <CButton className={`select-mode-btn ${selectMode ? 'active' : ''}`} onClick={toggleSelectMode}>
              {selectMode ? 'Cancel' : 'Select'}
            </CButton>
          )}
          <CButton className="upload-btn" onClick={() => setModalVisible(true)}>
            <CIcon icon={cilCloudUpload} className="me-2" />
            Upload
          </CButton>
        </div>
      </div>

      {/* Bulk toolbar */}
      {selectMode && (
        <div className="bulk-toolbar">
          <div className="bulk-toolbar-left">
            <button className="bulk-select-all-btn" onClick={isAllSelected ? deselectAll : selectAll}>
              <span className={`bulk-checkbox ${isAllSelected ? 'checked' : ''}`}>
                {isAllSelected && <CIcon icon={cilCheckAlt} />}
              </span>
              {isAllSelected ? 'Deselect All' : 'Select All'}
            </button>
            <span className="bulk-count">{checkedKeys.size} / {totalImages} selected</span>
          </div>
          <CButton
            className="bulk-download-btn"
            onClick={handleBulkDownload}
            disabled={checkedKeys.size === 0 || downloading}
          >
            {downloading ? (
              <><span className="btn-spinner me-2" />{downloadProgress}%</>
            ) : (
              <><CIcon icon={cilCloudDownload} className="me-2" />Download {checkedKeys.size > 0 ? `${checkedKeys.size} Image${checkedKeys.size > 1 ? 's' : ''}` : ''}</>
            )}
          </CButton>
        </div>
      )}

      {/* Progress bar */}
      {downloading && (
        <div className="download-progress-wrap">
          <div className="download-progress-bar" style={{ width: `${downloadProgress}%` }} />
        </div>
      )}

      {error && <div className="gallery-error">{error}</div>}

      {/* Image grid */}
      <CRow className={className} xs={{ gutter: 3 }}>
        {loading ? (
          <div className="gallery-loading"><div className="gallery-spinner" /><span>Loading gallery…</span></div>
        ) : totalImages === 0 ? (
          <div className="gallery-empty">
            <CIcon icon={cilImage} className="gallery-empty-icon" />
            <p>No images yet. Upload some!</p>
          </div>
        ) : (
          allImages.map(({ key, galleryId, imageIndex, filename, url, alt, title }) => {
            const isChecked = checkedKeys.has(key);
            return (
              <CCol sm={6} md={4} xl={2} key={key}>
                <CCard
                  className={`gallery-card ${selectMode ? 'selectable' : ''} ${isChecked ? 'selected' : ''}`}
                  onClick={selectMode ? () => toggleCheck(key) : undefined}
                >
                  <div className="gallery-card-img-wrap">
                    <CCardImage
                      orientation="top"
                      src={url}
                      alt={alt || `Image ${imageIndex + 1}`}
                      title={title}
                      className="gallery-card-img"
                    />

                    {/* Checkbox overlay */}
                    {selectMode && (
                      <div className={`card-checkbox ${isChecked ? 'card-checkbox--checked' : ''}`}>
                        {isChecked && <CIcon icon={cilCheckAlt} />}
                      </div>
                    )}

                    {/* Three-dot hover overlay (hidden in select mode) */}
                    {!selectMode && (
                      <div className="gallery-card-overlay">
                        {title && <span className="gallery-card-title-badge">{title}</span>}
                        <CDropdown className="gallery-card-menu">
                          <CDropdownToggle color="transparent" caret={false} className="gallery-menu-toggle">
                            <CIcon icon={cilOptions} />
                          </CDropdownToggle>
                          <CDropdownMenu>
                            <CDropdownItem onClick={() => handleSingleDownload(url, filename)}>
                              <CIcon icon={cilCloudDownload} className="me-2 text-secondary" />
                              Download Image
                            </CDropdownItem>
                            <CDropdownItem onClick={() => handleCopyImageLink(url)}>
                              <CIcon icon={cilCopy} className="me-2 text-secondary" />
                              Copy Image Link
                            </CDropdownItem>
                            <CDropdownItem
                              className="dropdown-item-danger"
                              onClick={() => setDeleteTarget({ galleryId, imageIndex, imageName: filename })}
                            >
                              <CIcon icon={cilTrash} className="me-2" />
                              Delete Image
                            </CDropdownItem>
                          </CDropdownMenu>
                        </CDropdown>
                      </div>
                    )}
                  </div>
                  {alt && <div className="gallery-card-alt-label">{alt}</div>}
                </CCard>
              </CCol>
            );
          })
        )}
      </CRow>

      {/* Upload Modal */}
      <CModal visible={modalVisible} onClose={handleCloseModal} size="xl" className="upload-modal" scrollable>
        <CModalHeader closeButton className="upload-modal-header">
          <CModalTitle><CIcon icon={cilCloudUpload} className="me-2" />Bulk Image Upload</CModalTitle>
        </CModalHeader>
        <CModalBody className="upload-modal-body">
          <div
            className={`drop-zone ${dragging ? 'drop-zone--active' : ''}`}
            onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <CIcon icon={cilCloudUpload} className="drop-zone-icon" />
            <p className="drop-zone-text">Drag &amp; drop images here, or <span>browse files</span></p>
            <p className="drop-zone-hint">PNG, JPG, WEBP — multiple files supported</p>
            <input ref={fileInputRef} type="file" multiple accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
          </div>

          {selectedFiles.length > 0 && (
            <div className="file-list">
              <div className="file-list-header">
                <span>{selectedFiles.length} image{selectedFiles.length > 1 ? 's' : ''} selected</span>
                <button className="clear-all-btn" onClick={() => { selectedFiles.forEach((f) => URL.revokeObjectURL(f.preview)); setSelectedFiles([]); }}>Clear all</button>
              </div>
              {selectedFiles.map((item, index) => (
                <div key={index} className="file-item">
                  <div className="file-thumb-wrap">
                    <img src={item.preview} alt={`preview-${index}`} className="file-thumb" />
                  </div>
                  <div className="file-fields">
                    <div className="file-name">{item.file.name}</div>
                    <div className="file-meta-row">
                      <div className="file-meta-field">
                        <CFormLabel className="meta-label">Title</CFormLabel>
                        <CFormInput size="sm" placeholder="e.g. Sunset at Beach" value={item.title} onChange={(e) => handleMetaChange(index, 'title', e.target.value)} className="meta-input" />
                      </div>
                      <div className="file-meta-field">
                        <CFormLabel className="meta-label">Alt Text</CFormLabel>
                        <CFormInput size="sm" placeholder="e.g. A scenic sunset view" value={item.alt} onChange={(e) => handleMetaChange(index, 'alt', e.target.value)} className="meta-input" />
                      </div>
                    </div>
                  </div>
                  <button className="file-remove-btn" onClick={() => handleRemoveFile(index)} title="Remove image">
                    <CIcon icon={cilTrash} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CModalBody>
        <CModalFooter className="upload-modal-footer">
          <CButton color="secondary" variant="outline" onClick={handleCloseModal} disabled={uploading}>Cancel</CButton>
          <CButton className="upload-submit-btn" onClick={handleUpload} disabled={uploading || selectedFiles.length === 0}>
            {uploading
              ? <><span className="btn-spinner" /> Uploading…</>
              : <><CIcon icon={cilCloudUpload} className="me-2" />Upload {selectedFiles.length > 0 ? `${selectedFiles.length} Image${selectedFiles.length > 1 ? 's' : ''}` : 'Images'}</>
            }
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Delete Confirm Modal */}
      <CModal visible={!!deleteTarget} onClose={() => !deleting && setDeleteTarget(null)} size="sm" className="delete-modal" alignment="center">
        <CModalHeader closeButton className="delete-modal-header">
          <CModalTitle>Delete Image</CModalTitle>
        </CModalHeader>
        <CModalBody className="delete-modal-body">
          <div className="delete-modal-icon-wrap"><CIcon icon={cilTrash} className="delete-modal-icon" /></div>
          <p className="delete-modal-text">Are you sure you want to delete this image? This action <strong>cannot be undone</strong>.</p>
          {deleteTarget?.imageName && <p className="delete-modal-filename">{deleteTarget.imageName}</p>}
        </CModalBody>
        <CModalFooter className="delete-modal-footer">
          <CButton color="secondary" variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleting} className="delete-cancel-btn">Cancel</CButton>
          <CButton className="delete-confirm-btn" onClick={handleDeleteConfirm} disabled={deleting}>
            {deleting ? <><span className="btn-spinner" /> Deleting…</> : <><CIcon icon={cilTrash} className="me-2" />Delete</>}
          </CButton>
        </CModalFooter>
      </CModal>

    </div>
  );
};

Gallery.propTypes = { className: PropTypes.string };
export default Gallery;

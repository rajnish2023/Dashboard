import React, { useEffect, useRef, useState } from 'react'
import {
  CForm,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CSpinner,
} from '@coreui/react'
import { useNavigate, useParams } from 'react-router-dom'
import { Editor } from '@tinymce/tinymce-react'
import { getSingleLocation, editLocationPage, fetchProducts } from '../../api/api'

const MAX_GALLERY_IMAGES = 10
const APP_URL = 'https://stonediscoveruk-apibackend.onrender.com/'
const S = {
  page: {
    minHeight: '100vh',
    background: '#f0f2f7',
    padding: '32px 24px',
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
  },
  topBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  breadcrumb: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    color: '#64748b',
    fontSize: 13,
  },
  breadcrumbSep: { color: '#cbd5e1', fontSize: 16 },
  breadcrumbCurrent: { color: '#1e293b', fontWeight: 600, fontSize: 13 },

  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 380px',
    gap: 24,
    alignItems: 'start',
  },

  card: {
    background: '#fff',
    borderRadius: 16,
    boxShadow: '0 1px 4px rgba(0,0,0,.06), 0 4px 16px rgba(0,0,0,.04)',
    overflow: 'hidden',
    marginBottom: 20,
  },
  cardHeader: {
    padding: '16px 24px',
    borderBottom: '1px solid #f1f5f9',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  cardHeaderDot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
  },
  cardHeaderTitle: { fontSize: 14, fontWeight: 600, color: '#1e293b', margin: 0 },
  cardBody: { padding: '24px' },

  label: {
    display: 'block',
    fontSize: 12,
    fontWeight: 600,
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: 6,
  },
  input: {
    width: '100%',
    padding: '10px 14px',
    border: '1.5px solid #e2e8f0',
    borderRadius: 10,
    fontSize: 14,
    color: '#1e293b',
    background: '#f8fafc',
    outline: 'none',
    transition: 'border-color .15s, box-shadow .15s',
    boxSizing: 'border-box',
  },
  textarea: {
    width: '100%',
    padding: '10px 14px',
    border: '1.5px solid #e2e8f0',
    borderRadius: 10,
    fontSize: 14,
    color: '#1e293b',
    background: '#f8fafc',
    outline: 'none',
    resize: 'vertical',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  },
  errorText: { fontSize: 12, color: '#ef4444', marginTop: 4 },

  slugRow: {
    display: 'flex',
    alignItems: 'center',
    background: '#f8fafc',
    border: '1.5px solid #e2e8f0',
    borderRadius: 10,
    overflow: 'hidden',
  },
  slugInput: {
    flex: 1,
    padding: '10px 14px',
    border: 'none',
    background: 'transparent',
    fontSize: 14,
    color: '#1e293b',
    outline: 'none',
  },

  bannerBox: {
    border: '2px dashed #e2e8f0',
    borderRadius: 12,
    cursor: 'pointer',
    overflow: 'hidden',
    position: 'relative',
    minHeight: 140,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#f8fafc',
    transition: 'border-color .2s',
  },
  bannerPreviewImg: { width: '100%', height: 180, objectFit: 'cover', display: 'block' },
  removeBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: '50%',
    background: 'rgba(15,23,42,.65)',
    color: '#fff',
    border: 'none',
    cursor: 'pointer',
    fontSize: 16,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  uploadPlaceholder: { textAlign: 'center', padding: 24 },
  uploadIcon: { fontSize: 28, marginBottom: 8, color: '#94a3b8' },
  uploadTitle: { fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 4 },
  uploadSub: { fontSize: 12, color: '#94a3b8' },

  galleryLaunch: {
    border: '2px dashed #c7d2fe',
    borderRadius: 12,
    padding: '20px 24px',
    cursor: 'pointer',
    background: '#f5f3ff',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    transition: 'background .2s, border-color .2s',
  },
  galleryLaunchIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontSize: 24,
    flexShrink: 0,
  },
  galleryLaunchTitle: { fontSize: 14, fontWeight: 600, color: '#4338ca', marginBottom: 2 },
  galleryLaunchSub: { fontSize: 12, color: '#6366f1' },

  miniGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
    gap: 10,
    marginTop: 14,
  },
  miniCard: {
    position: 'relative',
    borderRadius: 10,
    overflow: 'hidden',
    border: '1.5px solid #e2e8f0',
    background: '#f8fafc',
  },
  miniImg: { width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block' },
  miniLabel: {
    padding: '4px 6px',
    fontSize: 10,
    color: '#64748b',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    background: '#fff',
    borderTop: '1px solid #f1f5f9',
  },
  miniAlt: { padding: '0 6px 4px', fontSize: 10, color: '#94a3b8', fontStyle: 'italic' },
  miniRemove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: '50%',
    background: 'rgba(15,23,42,.6)',
    color: '#fff',
    border: 'none',
    cursor: 'pointer',
    fontSize: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },

  itemCard: {
    border: '1.5px solid #e2e8f0',
    borderRadius: 12,
    padding: '16px',
    marginBottom: 12,
    background: '#fafbff',
    position: 'relative',
  },
  itemIndex: {
    position: 'absolute',
    top: -10,
    left: 14,
    background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
    color: '#fff',
    fontSize: 10,
    fontWeight: 700,
    borderRadius: 6,
    padding: '2px 8px',
    letterSpacing: '0.5px',
  },
  addBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 16px',
    borderRadius: 8,
    border: '1.5px dashed #6366f1',
    background: 'transparent',
    color: '#6366f1',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    width: '100%',
    justifyContent: 'center',
    transition: 'background .15s',
  },
  removeItemBtn: {
    padding: '4px 12px',
    background: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#ef4444',
    borderRadius: 6,
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
  },

  statusBadge: (active) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '6px 14px',
    borderRadius: 20,
    fontSize: 13,
    fontWeight: 600,
    background: active ? '#f0fdf4' : '#fef2f2',
    color: active ? '#15803d' : '#dc2626',
    border: `1.5px solid ${active ? '#bbf7d0' : '#fecaca'}`,
    cursor: 'pointer',
    userSelect: 'none',
  }),
  statusDot: (active) => ({
    width: 7,
    height: 7,
    borderRadius: '50%',
    background: active ? '#22c55e' : '#ef4444',
  }),

  actionBar: {
    background: '#fff',
    borderRadius: 16,
    padding: '18px 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0 1px 4px rgba(0,0,0,.06), 0 4px 16px rgba(0,0,0,.04)',
    marginTop: 8,
    position: 'sticky',
    bottom: 16,
  },
  submitBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '11px 28px',
    background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(99,102,241,.35)',
    transition: 'opacity .15s, transform .1s',
  },
  cancelBtn: {
    padding: '11px 24px',
    background: '#f1f5f9',
    color: '#475569',
    border: 'none',
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },

  modalDropzone: (active) => ({
    border: `2px dashed ${active ? '#6366f1' : '#e2e8f0'}`,
    borderRadius: 14,
    background: active ? '#f5f3ff' : '#f8fafc',
    padding: '36px 24px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all .2s',
  }),
  modalGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: 14,
    marginTop: 20,
  },
  modalCard: {
    border: '1.5px solid #e2e8f0',
    borderRadius: 12,
    overflow: 'hidden',
    background: '#fff',
    position: 'relative',
  },
  modalImg: { width: '100%', aspectRatio: '4/3', objectFit: 'cover', display: 'block' },
  statsRow: {
    display: 'flex',
    gap: 16,
    marginBottom: 20,
  },
  statBox: {
    flex: 1,
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: 10,
    padding: '12px 16px',
    textAlign: 'center',
  },
  statNum: { fontSize: 22, fontWeight: 700, color: '#6366f1' },
  statLabel: { fontSize: 11, color: '#94a3b8', marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.5px' },

  spinner: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 300,
    gap: 16,
  },
  spinnerText: { color: '#6366f1', fontSize: 14, fontWeight: 600 },
}
 
const truncate = (s = '', n = 28) => (s.length > n ? s.slice(0, n) + '…' : s)
const genSlug = (t) =>
  t
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
 
const SectionCard = ({ title, dot = true, children, style = {} }) => (
  <div style={{ ...S.card, ...style }}>
    <div style={S.cardHeader}>
      {dot && <div style={S.cardHeaderDot} />}
      <p style={S.cardHeaderTitle}>{title}</p>
    </div>
    <div style={S.cardBody}>{children}</div>
  </div>
)

const Field = ({ label, error, children, mt = 0 }) => (
  <div style={{ marginTop: mt }}>
    <label style={S.label}>{label}</label>
    {children}
    {error && <p style={S.errorText}>{error}</p>}
  </div>
)
 
const EditLocation = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  const [location, setLocation] = useState({
    title: '',
    slug: '',
    shortdescription: '',
    description: '',
    status: 'active',
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
  })

  const [productsList, setProductsList] = useState([])
  const [selectedProducts, setSelectedProducts] = useState([])
  const [searchQuery, setSearchQuery] = useState('')

  const [faqs, setFaqs] = useState([{ id: Date.now(), question: '', answer: '' }])
  const [banner, setBanner] = useState(null)
  const [bannerPreview, setBannerPreview] = useState('')

  const [galleryImages, setGalleryImages] = useState([])
  const [galleryPreview, setGalleryPreview] = useState([])
  const [existingGallery, setExistingGallery] = useState([])

  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [schemas, setSchemas] = useState([{ id: Date.now(), code: '' }])

  const bannerInputRef = useRef(null)
 
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await fetchProducts();
        setProductsList(res.data.data || []);
      } catch (err) {
        console.error('Failed to load products:', err);
      }
    };
    loadProducts();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const res = await getSingleLocation(token, id)
        const data = res.data.data
         console.log(data);
        setLocation({
          title: data.title || '',
          slug: data.slug || '',
          shortdescription: data.shortdescription || '',
          description: data.description || '',
          status: data.status || 'active',
          metaTitle: data.metaTitle || '',
          metaDescription: data.metaDescription || '',
          metaKeywords: data.metaKeywords || '',
        })

        if (data.banner) setBannerPreview(APP_URL +'uploads/'+data.banner)
            
        if (data.galleries && data.galleries.length > 0) {
            setExistingGallery(data.galleries[0].images || [])
        }

        if (data.products?.length) {
          setSelectedProducts(data.products.map(p => (p._id || p).toString()))
        }

        if (data.faqs?.length) {
          setFaqs(
            data.faqs.map((f) => ({
              id: Date.now() + Math.random(),
              question: f.question,
              answer: f.answer,
            }))
          )
        }
       
        if (data.schemas?.length) {
            setSchemas(data.schemas)
          }


      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [id])

  useEffect(() => {
    return () => {
      if (bannerPreview?.startsWith('blob:')) URL.revokeObjectURL(bannerPreview)
    }
  }, [bannerPreview])

  const setField = (name, value) => setLocation((prev) => ({ ...prev, [name]: value }))

  const handleTitleChange = (e) => {
    const title = e.target.value
    setField('title', title)
    setField('slug', genSlug(title))
  }

  const handleInputChange = (e) => {
    const { name, value, files } = e.target
    if (name === 'banner') {
      const file = files?.[0]
      setBanner(file || null)
      setBannerPreview(file ? URL.createObjectURL(file) : '')
      setErrors((p) => ({ ...p, banner: '' }))
      return
    } else if (name === 'galleryImages') {
      const fileArray = Array.from(files)
      setGalleryImages((prev) => [...prev, ...fileArray])
      setGalleryPreview((prev) => [...prev, ...fileArray.map(file => URL.createObjectURL(file))])
      return
    }
    setField(name, value)
  }

  const handleEditorChange = (content) => setField('description', content)

  const toggleStatus = () =>
    setLocation((p) => ({ ...p, status: p.status === 'active' ? 'inactive' : 'active' }))

  const removeBannerImage = () => {
    setBanner(null)
    setBannerPreview('')
    if (bannerInputRef.current) bannerInputRef.current.value = ''
  }

  const handleRemoveGalleryImage = (index) => {
    setGalleryImages((prev) => {
      const newImages = [...prev]
      newImages.splice(index, 1)
      return newImages
    })
    setGalleryPreview((prev) => {
      const newPreview = [...prev]
      newPreview.splice(index, 1)
      return newPreview
    })
  }

  const handleRemoveExistingGalleryImage = (index) => {
    setExistingGallery((prev) => {
      const newImages = [...prev]
      newImages.splice(index, 1)
      return newImages
    })
  }

  const handleFaqChange = (id, field, value) =>
    setFaqs((p) => p.map((f) => (f.id === id ? { ...f, [field]: value } : f)))
  const addFaq = () => setFaqs((p) => [...p, { id: Date.now(), question: '', answer: '' }])
  const removeFaq = (id) => setFaqs((p) => p.filter((f) => f.id !== id))

  const handleSchemaChange = (id, value) =>
    setSchemas((p) => p.map((s) => (s.id === id ? { ...s, code: value } : s)))
  const addSchema = () => setSchemas((p) => [...p, { id: Date.now(), code: '' }])
  const removeSchema = (id) => setSchemas((p) => p.filter((s) => s.id !== id))


  const validateForm = () => {
    const err = {}
    if (!location.title.trim()) err.title = 'Title is required'
    if (!location.description.trim()) err.description = 'Description is required'
    setErrors(err)
    return Object.keys(err).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    setLoading(true)
    const formData = new FormData() 

    Object.entries(location).forEach(([key, value]) => formData.append(key, value))

    if (banner) formData.append('banner', banner)

    galleryImages.forEach(file => formData.append('gallery_0', file))
    
    const galleriesData = [{ images: existingGallery, altTexts: [...existingGallery.map(() => ''), ...galleryImages.map(() => '')] }];
    formData.append('galleries', JSON.stringify(galleriesData));

    formData.append('faqs', JSON.stringify(faqs))
    formData.append('schemas', JSON.stringify(schemas))
    formData.append('products', JSON.stringify(selectedProducts))

    try {
      await editLocationPage(token, id, formData)
      navigate('/locations')
    } catch (err) {
      console.error(err)
      alert('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={S.page}>
      <div style={S.topBar}>
        <div>
          <div style={S.breadcrumb}>
            <span>Locations</span>
            <span style={S.breadcrumbSep}>›</span>
            <span style={S.breadcrumbCurrent}>Edit Location</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={S.spinner}>
          <CSpinner color="primary" />
          <p style={S.spinnerText}>Loading location…</p>
        </div>
      ) : (
        <CForm onSubmit={handleSubmit}>
          <div style={S.grid}>
            <div>
              <SectionCard title="Location Details">
                <Field label="Location Name" error={errors.title}>
                  <input
                    style={S.input}
                    value={location.title}
                    onChange={handleTitleChange}
                    placeholder="e.g. Eiffel Tower, Paris"
                  />
                </Field>

                <Field label="URL Slug" mt={18}>
                  <div style={S.slugRow}>
                    <input
                      style={S.slugInput}
                      value={location.slug}
                      name="slug"
                      onChange={handleInputChange}
                      placeholder="auto-generated-slug"
                    />
                  </div>
                </Field>

                <Field label="Short Description" mt={18}>
                  <textarea
                    style={{ ...S.textarea, minHeight: 80 }}
                    name="shortdescription"
                    value={location.shortdescription}
                    onChange={handleInputChange}
                    placeholder="A brief summary shown in cards and listings…"
                    rows={3}
                  />
                </Field>

                <Field label="Full Description" error={errors.description} mt={18}>
                  <Editor
                    apiKey="xm2jl4fyvmnopu9ylxubcadd6h1xjveyxec2bk2mtk3536yq"
                    value={location.description}
                    onEditorChange={handleEditorChange}
                     init={{
                        height: 500,
                        menubar: true,
                        plugins: ['image', 'link', 'code', 'lists', 'table', 'fullscreen'],
                        toolbar:
                            'undo redo | bold italic | alignleft aligncenter alignright | image | link | h1 h2 h3 h4 h5 h6 | code | fullscreen |numlist bullist',
                        content_style: 'h1,h2,h3,h4,h5,h6 { color: #000; }',
                    }}
                  />
                </Field>
              </SectionCard>
              <SectionCard title="Media">
                <Field label="Banner Image" error={errors.banner}>
                  <div
                    style={S.bannerBox}
                    onClick={() => !bannerPreview && bannerInputRef.current?.click()}
                  >
                    <input
                      ref={bannerInputRef}
                      type="file"
                      name="banner"
                      accept="image/*"
                      onChange={handleInputChange}
                      style={{ display: 'none' }}
                    />
                    {bannerPreview ? (
                      <>
                        <img src={bannerPreview} alt="Banner" style={S.bannerPreviewImg} />
                        <button
                          type="button"
                          style={S.removeBtn}
                          onClick={(e) => { e.stopPropagation(); removeBannerImage() }}
                        >×</button>
                      </>
                    ) : (
                      <div style={S.uploadPlaceholder}>
                        <div style={S.uploadIcon}>🖼️</div>
                        <p style={S.uploadTitle}>Drop banner here or click to upload</p>
                        <p style={S.uploadSub}>JPG, PNG, WEBP — recommended 1200×400</p>
                      </div>
                    )}
                  </div>
                </Field>

                <Field label="Featured Image" mt={20}>
                  <div style={{ border: '2px dashed #e2e8f0', borderRadius: 12, padding: 24, background: '#f8fafc', textAlign: 'center' }}>
                    <label style={{ cursor: 'pointer', display: 'block' }}>
                      <div style={S.uploadIcon}>📸</div>
                      <p style={S.uploadTitle}>Click to upload gallery images</p>
                      <p style={S.uploadSub}>You can select multiple files</p>
                      <input
                        type="file"
                        name="galleryImages"
                        accept="image/*"
                        multiple
                        onChange={handleInputChange}
                        style={{ display: 'none' }}
                      />
                    </label>

                    {(existingGallery.length > 0 || galleryPreview.length > 0) && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 20 }}>
                        {existingGallery.map((img, idx) => (
                          <div key={`existing-${idx}`} style={{ position: 'relative', width: 80, height: 80 }}>
                            <img src={APP_URL + 'uploads/' + img} alt={`Existing ${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8, border: '1px solid #e2e8f0' }} />
                            <button
                              type="button"
                              style={{ ...S.removeBtn, top: -8, right: -8, width: 22, height: 22, fontSize: 12 }}
                              onClick={() => handleRemoveExistingGalleryImage(idx)}
                            >×</button>
                          </div>
                        ))}
                        {galleryPreview.map((img, idx) => (
                          <div key={`new-${idx}`} style={{ position: 'relative', width: 80, height: 80 }}>
                            <img src={img} alt={`Preview ${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8, border: '1px solid #e2e8f0' }} />
                            <button
                              type="button"
                              style={{ ...S.removeBtn, top: -8, right: -8, width: 22, height: 22, fontSize: 12 }}
                              onClick={() => handleRemoveGalleryImage(idx)}
                            >×</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </Field>

                <Field label="Associated Products" error={errors.products} mt={20}>
                  <input
                    style={{ ...S.input, marginBottom: 12 }}
                    placeholder="Search products by title..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <div style={{ maxHeight: 250, overflowY: 'auto', border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '12px 16px', backgroundColor: '#f8fafc' }}>
                    {productsList.filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase())).map(p => {
                      const isChecked = selectedProducts.includes(p._id.toString());
                      return (
                        <div key={p._id} style={{ display: 'flex', alignItems: 'center', padding: '6px 0' }}>
                          <input
                            type="checkbox"
                            id={`prod-${p._id}`}
                            checked={isChecked}
                            onChange={() => {
                              if (isChecked) {
                                setSelectedProducts(selectedProducts.filter(id => id.toString() !== p._id.toString()));
                              } else {
                                setSelectedProducts([...selectedProducts, p._id.toString()]);
                              }
                            }}
                            style={{ marginRight: 10, width: 16, height: 16, cursor: 'pointer' }}
                          />
                          <label htmlFor={`prod-${p._id}`} style={{ cursor: 'pointer', fontSize: 13, color: '#334155', userSelect: 'none', margin: 0, fontWeight: 500 }}>
                            {p.title}
                          </label>
                        </div>
                      );
                    })}
                    {productsList.length === 0 && <p style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center', margin: 0 }}>No products available.</p>}
                  </div>
                </Field>
              </SectionCard>
              <SectionCard title="Frequently Asked Questions">
                {faqs.map((faq, i) => (
                  <div key={faq.id} style={{ ...S.itemCard, marginTop: i === 0 ? 0 : 16 }}>
                    <span style={S.itemIndex}>FAQ {i + 1}</span>
                    <input
                      style={{ ...S.input, marginTop: 8 }}
                      placeholder="Question…"
                      value={faq.question}
                      onChange={(e) => handleFaqChange(faq.id, 'question', e.target.value)}
                    />
                    {errors[`faq_q_${i}`] && <p style={S.errorText}>{errors[`faq_q_${i}`]}</p>}
                    <textarea
                      style={{ ...S.textarea, minHeight: 70, marginTop: 10 }}
                      placeholder="Answer…"
                      rows={3}
                      value={faq.answer}
                      onChange={(e) => handleFaqChange(faq.id, 'answer', e.target.value)}
                    />
                    {errors[`faq_a_${i}`] && <p style={S.errorText}>{errors[`faq_a_${i}`]}</p>}
                    {faqs.length > 1 && (
                      <div style={{ textAlign: 'right', marginTop: 8 }}>
                        <button
                          type="button"
                          style={S.removeItemBtn}
                          onClick={() => removeFaq(faq.id)}
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                <button type="button" style={{ ...S.addBtn, marginTop: 12 }} onClick={addFaq}>
                  + Add FAQ
                </button>
              </SectionCard>
            </div>
            <div>
              <SectionCard title="Publish Settings">
                <label style={S.label}>Status</label>
                <div
                  style={S.statusBadge(location.status === 'active')}
                  onClick={toggleStatus}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) =>
                    (e.key === 'Enter' || e.key === ' ') && toggleStatus()
                  }
                >
                  <span style={S.statusDot(location.status === 'active')} />
                  {location.status === 'active' ? 'Active — Visible to users' : 'Inactive — Hidden'}
                </div>
                <select
                  name="status"
                  value={location.status}
                  onChange={handleInputChange}
                  style={{ display: 'none' }}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </SectionCard>
              <SectionCard title="SEO Settings">
                <Field label="Meta Title">
                  <input
                    style={S.input}
                    placeholder="Page title for search engines"
                    name="metaTitle"
                    value={location.metaTitle}
                    onChange={handleInputChange}
                  />
                  <p style={{ ...S.uploadSub, marginTop: 4 }}>
                    {location.metaTitle.length}/60 characters
                  </p>
                </Field>

                <Field label="Meta Description" mt={16}>
                  <textarea
                    style={{ ...S.textarea, minHeight: 80 }}
                    placeholder="Describe this page for search engines…"
                    name="metaDescription"
                    value={location.metaDescription}
                    onChange={handleInputChange}
                    rows={3}
                  />
                  <p style={{ ...S.uploadSub, marginTop: 4 }}>
                    {location.metaDescription.length}/160 characters
                  </p>
                </Field>

                <Field label="Meta Keywords" mt={16}>
                  <input
                    style={S.input}
                    placeholder="keyword1, keyword2, keyword3"
                    name="metaKeywords"
                    value={location.metaKeywords}
                    onChange={handleInputChange}
                  />
                </Field>
              </SectionCard>
              <SectionCard title="Schema / Structured Data">
                {schemas.map((schema, i) => (
                  <div key={schema.id} style={{ ...S.itemCard, marginTop: i === 0 ? 0 : 14 }}>
                    <span style={S.itemIndex}>Schema {i + 1}</span>
                    <textarea
                      style={{ ...S.textarea, minHeight: 100, fontFamily: 'monospace', fontSize: 12, marginTop: 8 }}
                      placeholder={'{\n  "@context": "https://schema.org",\n  …\n}'}
                      rows={5}
                      value={schema.code}
                      onChange={(e) => handleSchemaChange(schema.id, e.target.value)}
                    />
                    {schemas.length >= 1 && (
                      <div style={{ textAlign: 'right', marginTop: 8 }}>
                        <button type="button" style={S.removeItemBtn} onClick={() => removeSchema(schema.id)}>
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                <button type="button" style={{ ...S.addBtn, marginTop: 12 }} onClick={addSchema}>
                  + Add Schema Block
                </button>
              </SectionCard>
            </div>
          </div>
          <div style={S.actionBar}>
            <p style={{ margin: 0, fontSize: 13, color: '#94a3b8' }}>
              {Object.keys(errors).length > 0
                ? `${Object.keys(errors).length} field(s) need attention`
                : 'Form is ready to submit'}
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                style={S.cancelBtn}
                onClick={() => navigate('/locations')}
              >
                Cancel
              </button>
              <button type="submit" style={S.submitBtn}>
                 Update Location
              </button>
            </div>
          </div>
        </CForm>
      )}

    </div>
  )
}

export default EditLocation

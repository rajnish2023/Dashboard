import React, { useState, useEffect } from 'react';
import {
    CButton, CCard, CCardBody, CCardHeader,
    CCol, CRow, CForm, CFormInput, CFormLabel,
    CFormSelect, CFormTextarea, CFormText, CSpinner
} from '@coreui/react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchProductCategoryById, updateProductCategory, fetchProductCategories } from '../../api/api';
import './productstyle.css';
import '../blogs/blogstyle.css';
import { Editor } from '@tinymce/tinymce-react';

const ProductCategoryUpdate = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    const [category, setCategory] = useState({
        title: '',
        slug: '',
        shortdescription:'',
        sectionDescription: '',
        extDescription: '',
        description: '',
        status: 'active',
        image: null,
        categoryicon: null,
        featuredimage: null,
        previewcateicon: null,
        categoryfeaturedpreview: null,
        preview: null,
        aboutusimage: null,
        ctaimage: null,
        aboutuspreview: null,
        ctapreview: null,
        metaTitle: '',
        metaDescription: '',
        metaKeywords: '',
        faqs: [{ title: '', description: '' }],
        schemaMarkup: [''],
        parent: '',
    });

    const [categories, setCategories] = useState([]);
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const token = localStorage.getItem('token');
    const APP_URL = 'https://stonediscoveruk-apibackend.onrender.com';

    const generateSlug = (title) =>
        title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

    const handleInputChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'image') {
            const file = files[0];
            setCategory((prev) => ({
                ...prev,
                image: file,
                preview: file ? URL.createObjectURL(file) : prev.preview,
            }));
        }
        else if (name === 'categoryicon') {
            const file = files[0];
            setCategory((prev) => ({
                ...prev,
                categoryicon: file,
                previewcateicon: file ? URL.createObjectURL(file) : prev.previewcateicon,
            }));
        }
        else if (name === 'featuredimage') {
            const file = files[0];
            setCategory((prev) => ({
                ...prev,
                featuredimage: file,
                categoryfeaturedpreview: file ? URL.createObjectURL(file) : prev.categoryfeaturedpreview,
            }));
        }

        else if (name === 'aboutusimage') {
        const file = files[0];
        setCategory((prev) => ({
        ...prev,
        aboutusimage: file,
        aboutuspreview: file
            ? URL.createObjectURL(file)
            : prev.aboutuspreview,
        }));
        }

        else if (name === 'ctaimage') {
        const file = files[0];
        setCategory((prev) => ({
        ...prev,
        ctaimage: file,
        ctapreview: file
            ? URL.createObjectURL(file)
            : prev.ctapreview,
        }));
        }
        
        else {
            setCategory((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleTitleChange = (e) => {
        const title = e.target.value;
        setCategory((prev) => ({
            ...prev,
            title,
            slug: generateSlug(title),
        }));
    };

    const handleFaqChange = (index, field, value) => {
        setCategory((prev) => {
            const updatedFaqs = [...prev.faqs];
            updatedFaqs[index][field] = value;
            return { ...prev, faqs: updatedFaqs };
        });
    };

    const addFaq = () => {
        setCategory((prev) => ({
            ...prev,
            faqs: [...prev.faqs, { title: '', description: '' }],
        }));
    };

    const removeFaq = (index) => {
        setCategory((prev) => {
            const updatedFaqs = [...prev.faqs];
            updatedFaqs.splice(index, 1);
            return { ...prev, faqs: updatedFaqs };
        });
    };

    const handleSchemaChange = (index, value) => {
        const updatedSchema = [...category.schemaMarkup];
        updatedSchema[index] = value;
        setCategory((prev) => ({ ...prev, schemaMarkup: updatedSchema }));
    };

    const addSchema = () => {
        setCategory((prev) => ({ ...prev, schemaMarkup: [...prev.schemaMarkup, ''] }));
    };

    const removeSchema = (index) => {
        const updatedSchema = [...category.schemaMarkup];
        updatedSchema.splice(index, 1);
        setCategory((prev) => ({ ...prev, schemaMarkup: updatedSchema }));
    };

    const validateForm = () => {
        const validationErrors = {};
        if (!category.title) validationErrors.title = 'Title is required';
        if (!category.slug) validationErrors.slug = 'Slug is required';
        if (!category.description) validationErrors.description = 'Description is required';
        if (!category.shortdescription) validationErrors.shortdescription = 'Short Description required';
        if (!category.extDescription) validationErrors.extDescription = 'Extra Short Description required';

        setErrors(validationErrors);
        return Object.keys(validationErrors).length === 0;
    };

    const handleEditorChange = (content) => {
        setCategory((prev) => ({ ...prev, description: content }));
    };

    const handleExtDescriptionChange = (content) => {
     setCategory(prev => ({ ...prev, extDescription: content }));
};

    const handleSectionDescriptionChange = (content) => {
     setCategory(prev => ({ ...prev, sectionDescription: content }));
};

    const handleSubmit = async () => {
        if (!validateForm()) return;
        setLoading(true);
        setServerError('');

        const formData = new FormData();
        Object.entries(category).forEach(([key, value]) => {
            if (['preview', 'previewcateicon', 'categoryfeaturedpreview', 'aboutuspreview', 'ctapreview'].includes(key)) return;
            
            if (key === 'faqs' || key === 'schemaMarkup') {
              formData.append(key, JSON.stringify(value));
            } else if (Array.isArray(value)) {
              value.forEach(val => formData.append(key, val));
            } else if (key === 'parent' && (value === '' || value === null)) {
              formData.append(key, 'none');
            } else if (value) {
              formData.append(key, value);
            }
          });

        try {
            await updateProductCategory(id, formData);
            navigate('/product-categories');
        } catch (error) {
            setServerError(error.response?.data?.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const loadCategories = async () => {
            try {
                const res = await fetchProductCategories();
                setCategories((res.data || []).filter(cat => cat._id !== id));
            } catch (err) {
                console.error('Failed to load categories:', err);
            }
        };
        const fetchCategory = async () => {
            try {
                const data = await fetchProductCategoryById(id);
                setCategory({
                    ...data.data,
                    parent: data.data.parent?._id || data.data.parent || '',
                    extDescription: data.data.extdesc || '',
                    sectionDescription: data.data.sectionDescription || '',
                    schemaMarkup: data.data.schemaMarkup || [''],
                    
                    preview: data.data.image ? `${APP_URL}/uploads/${data.data.image}` : null,
                    previewcateicon: data.data.categoryicon? `${APP_URL}/uploads/${data.data.categoryicon}` : null,
                    categoryfeaturedpreview: data.data.featuredimage? `${APP_URL}/uploads/${data.data.featuredimage}` : null,
                    aboutuspreview: data.data.aboutusimage ? `${APP_URL}/uploads/${data.data.aboutusimage}` : null,
                    ctapreview: data.data.ctaimage ? `${APP_URL}/uploads/${data.data.ctaimage}` : null,

                });
            } catch (error) {
                setServerError('Failed to fetch category details.');
            } finally {
                setFetching(false);
            }
        };

        loadCategories();
        fetchCategory();
    }, [id, token]);

    if (fetching) {
        return (
            <div className="text-center py-5">
                <CSpinner color="primary" size="lg" />
            </div>
        );
    }

    return (
        <>
            {loading && (
                <div className="loading-overlay">
                    <div className="loading-content">
                        <CSpinner color="primary" size="lg" />
                        <p>Please wait, Your request is processing...</p>
                    </div>
                </div>
            )}
            <CForm onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
                <div className="form-container">
                    {/* Page Action Header */}
                    <div className="page-header-row">
                        <div className="page-title-area">
                            <h3>Update Product Category</h3>
                            <p>Update configurations, images, FAQs and meta details</p>
                        </div>
                        <div className="header-actions">
                            <CButton color="secondary" className="cancel-btn" onClick={() => navigate('/product-categories')}>
                                Cancel
                            </CButton>
                            <CButton color="primary" type="submit" className="submit-btn">
                                Save Changes
                            </CButton>
                        </div>
                    </div>

                    {serverError && <p className="text-danger mb-4">{serverError}</p>}

                    <CRow>
                        {/* Left Column (col-8) */}
                        <CCol xs={12} md={8} className="mb-4">
                            
                            {/* Category Details Card */}
                            <CCard className="mb-4">
                                <CCardHeader>
                                    <strong>Category Details</strong>
                                </CCardHeader>
                                <CCardBody>
                                    <CFormLabel htmlFor="title">Title</CFormLabel>
                                    <CFormInput
                                        id="title"
                                        name="title"
                                        value={category.title}
                                        onChange={handleTitleChange}
                                        placeholder="Enter title"
                                        className="form-input"
                                    />
                                    {errors.title && <CFormText className="text-danger">{errors.title}</CFormText>}

                                    <CFormLabel htmlFor="slug" className="mt-3">Slug</CFormLabel>
                                    <CFormInput
                                        id="slug"
                                        name="slug"
                                        value={category.slug}
                                        onChange={handleInputChange}
                                        placeholder="Enter slug"
                                        className="form-input"
                                    />
                                    {errors.slug && <CFormText className="text-danger">{errors.slug}</CFormText>}

                                    <CFormLabel htmlFor="shortdescription" className="mt-3">Short Description</CFormLabel>
                                    <CFormTextarea
                                        id="shortdescription"
                                        name="shortdescription"
                                        value={category.shortdescription}
                                        onChange={handleInputChange}
                                        rows={3}
                                        placeholder="Enter Short description"
                                        className="form-textarea"
                                    />
                                    {errors.shortdescription && <CFormText className="text-danger">{errors.shortdescription}</CFormText>}

                                    <CFormLabel className="mt-3">Section Description</CFormLabel>
                                    <Editor
                                        apiKey="xm2jl4fyvmnopu9ylxubcadd6h1xjveyxec2bk2mtk3536yq"
                                        value={category.sectionDescription}
                                        onEditorChange={handleSectionDescriptionChange}
                                        init={{
                                            height: 300,
                                            menubar: true,
                                            plugins: ['image', 'link', 'code', 'lists', 'table', 'fullscreen'],
                                            toolbar: 'undo redo | bold italic | alignleft aligncenter alignright | image | link | code | fullscreen | numlist bullist',
                                            content_style: 'h1,h2,h3,h4,h5,h6 { color: #000; }',
                                        }}
                                    />

                                    <CFormLabel className="mt-3">Extra Short Description</CFormLabel>
                                    <Editor
                                        apiKey="xm2jl4fyvmnopu9ylxubcadd6h1xjveyxec2bk2mtk3536yq"
                                        value={category.extDescription}
                                        onEditorChange={handleExtDescriptionChange}
                                        init={{
                                            height: 300,
                                            menubar: true,
                                            plugins: ['image', 'link', 'code', 'lists', 'table', 'fullscreen'],
                                            toolbar: 'undo redo | bold italic | alignleft aligncenter alignright | image | link | code | fullscreen | numlist bullist',
                                            content_style: 'h1,h2,h3,h4,h5,h6 { color: #000; }',
                                        }}
                                    />
                                    {errors.extDescription && <CFormText className="text-danger">{errors.extDescription}</CFormText>}

                                    <CFormLabel htmlFor="description" className="mt-3">Description</CFormLabel>
                                    <Editor
                                        apiKey="xm2jl4fyvmnopu9ylxubcadd6h1xjveyxec2bk2mtk3536yq"
                                        value={category.description}
                                        onEditorChange={handleEditorChange}
                                        init={{
                                            height: 400,
                                            menubar: true,
                                            plugins: ['image', 'link', 'code', 'lists', 'table', 'fullscreen'],
                                            toolbar: 'undo redo | bold italic | alignleft aligncenter alignright | image | link | h1 h2 h3 h4 h5 h6 | code | fullscreen | numlist bullist',
                                            content_style: 'h1,h2,h3,h4,h5,h6 { color: #000; }',
                                        }}
                                    />
                                    {errors.description && <CFormText className="text-danger">{errors.description}</CFormText>}
                                </CCardBody>
                            </CCard>

                            {/* Media Card */}
                            <CCard className="mb-4">
                                <CCardHeader>
                                    <strong>Media Images</strong>
                                </CCardHeader>
                                <CCardBody>
                                    {/* Banner Image */}
                                    <CFormLabel htmlFor="image">Banner Image</CFormLabel>
                                    <CFormInput
                                        type="file"
                                        name="image"
                                        id="image"
                                        accept="image/*"
                                        onChange={handleInputChange}
                                        className="form-file mb-2"
                                    />
                                    {category.preview && (
                                        <div className="image-preview mb-3">
                                            <img src={category.preview} alt="Preview" style={{ width: '120px', height: '80px', objectFit: 'cover' }} />
                                        </div>
                                    )}

                                    {/* Category Icon */}
                                    <CFormLabel htmlFor="categoryicon" className="mt-3">Category Icon</CFormLabel>
                                    <CFormInput
                                        type="file"
                                        name="categoryicon"
                                        id="cimage"
                                        accept="image/*"
                                        onChange={handleInputChange}
                                        className="form-file mb-2"
                                    />
                                    {category.previewcateicon && (
                                        <div className="image-preview mb-3">
                                            <img src={category.previewcateicon} alt="Preview" style={{ width: '120px', height: '80px', objectFit: 'cover' }} />
                                        </div>
                                    )}

                                    {/* Featured Image */}
                                    <CFormLabel htmlFor="featuredimage" className="mt-3">Featured Image</CFormLabel>
                                    <CFormInput
                                        type="file"
                                        name="featuredimage"
                                        id="fimage"
                                        accept="image/*"
                                        onChange={handleInputChange}
                                        className="form-file mb-2"
                                    />
                                    {category.categoryfeaturedpreview && (
                                        <div className="image-preview mb-3">
                                            <img src={category.categoryfeaturedpreview} alt="Preview" style={{ width: '120px', height: '80px', objectFit: 'cover' }} />
                                        </div>
                                    )}

                                    {/* About Us Image */}
                                    <CFormLabel htmlFor="aboutusimage" className="mt-3">About Us Image</CFormLabel>
                                    <CFormInput
                                        type="file"
                                        name="aboutusimage"
                                        id="aboutusimage"
                                        accept="image/*"
                                        onChange={handleInputChange}
                                        className="form-file mb-2"
                                    />
                                    {category.aboutuspreview && (
                                        <div className="image-preview mb-3">
                                            <img src={category.aboutuspreview} alt="Preview" style={{ width: '120px', height: '80px', objectFit: 'cover' }} />
                                        </div>
                                    )}

                                    {/* CTA Image */}
                                    <CFormLabel htmlFor="ctaimage" className="mt-3">CTA Image</CFormLabel>
                                    <CFormInput
                                        type="file"
                                        name="ctaimage"
                                        id="ctaimage"
                                        accept="image/*"
                                        onChange={handleInputChange}
                                        className="form-file mb-2"
                                    />
                                    {category.ctapreview && (
                                        <div className="image-preview mb-3">
                                            <img src={category.ctapreview} alt="Preview" style={{ width: '120px', height: '80px', objectFit: 'cover' }} />
                                        </div>
                                    )}
                                </CCardBody>
                            </CCard>

                        </CCol>

                        {/* Right Column (col-4) */}
                        <CCol xs={12} md={4} className="mb-4">
                            
                            {/* Publish Settings */}
                            <CCard className="mb-4">
                                <CCardHeader>
                                    <strong>Publish Settings</strong>
                                </CCardHeader>
                                <CCardBody>
                                    <CFormLabel htmlFor="status">Status</CFormLabel>
                                    <CFormSelect
                                        name="status"
                                        id="status"
                                        value={category.status}
                                        onChange={handleInputChange}
                                        className="form-select mb-3"
                                    >
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </CFormSelect>

                                    <CFormLabel htmlFor="parent">Parent Category</CFormLabel>
                                    <CFormSelect
                                        name="parent"
                                        id="parent"
                                        value={category.parent}
                                        onChange={handleInputChange}
                                        className="form-select"
                                    >
                                        <option value="">None (Is Parent Category)</option>
                                        {categories.filter(cat => cat._id !== id && !cat.parent).map(cat => (
                                            <option key={cat._id} value={cat._id}>{cat.title}</option>
                                        ))}
                                    </CFormSelect>
                                </CCardBody>
                            </CCard>

                            {/* SEO Details */}
                            <CCard className="mb-4">
                                <CCardHeader>
                                    <strong>SEO Settings</strong>
                                </CCardHeader>
                                <CCardBody>
                                    <CFormLabel htmlFor="metaTitle">Meta Title</CFormLabel>
                                    <CFormInput
                                        id="metaTitle"
                                        name="metaTitle"
                                        value={category.metaTitle}
                                        onChange={handleInputChange}
                                        placeholder="Enter meta title"
                                        className="form-input"
                                    />

                                    <CFormLabel htmlFor="metaKeywords">Meta Keywords</CFormLabel>
                                    <CFormInput
                                        id="metaKeywords"
                                        name="metaKeywords"
                                        value={category.metaKeywords}
                                        onChange={handleInputChange}
                                        placeholder="Enter meta keywords"
                                        className="form-input"
                                    />

                                    <CFormLabel htmlFor="metaDescription">Meta Description</CFormLabel>
                                    <CFormTextarea
                                        id="metaDescription"
                                        name="metaDescription"
                                        value={category.metaDescription}
                                        onChange={handleInputChange}
                                        rows={3}
                                        placeholder="Enter meta description"
                                        className="form-textarea"
                                    />
                                </CCardBody>
                            </CCard>

                            {/* FAQs Card */}
                            <CCard className="mb-4">
                                <CCardHeader>
                                    <strong>FAQs</strong>
                                </CCardHeader>
                                <CCardBody>
                                    {category.faqs.map((faq, idx) => (
                                        <div key={idx} className="mb-4 pb-3 border-bottom">
                                            <CFormLabel>Question #{idx + 1}</CFormLabel>
                                            <CFormInput
                                                value={faq.title}
                                                onChange={(e) => handleFaqChange(idx, 'title', e.target.value)}
                                                placeholder="Enter Question"
                                                className="form-input mb-2"
                                            />

                                            <CFormLabel>Answer</CFormLabel>
                                            <Editor
                                                apiKey="xm2jl4fyvmnopu9ylxubcadd6h1xjveyxec2bk2mtk3536yq"
                                                value={faq.description}
                                                onEditorChange={(content) => handleFaqChange(idx, 'description', content)}
                                                init={{
                                                    height: 200,
                                                    menubar: false,
                                                    plugins: ['lists', 'link', 'code', 'fullscreen'],
                                                    toolbar: 'undo redo | bold italic | bullist numlist | link | code | fullscreen',
                                                }}
                                            />

                                            <div className="text-end">
                                                <CButton
                                                    color="danger"
                                                    size="sm"
                                                    className="btn-outline-danger mt-2"
                                                    variant="outline"
                                                    onClick={() => removeFaq(idx)}
                                                    disabled={category.faqs.length === 1}
                                                >
                                                    Remove FAQ
                                                </CButton>
                                            </div>
                                        </div>
                                    ))}
                                    <CButton color="success" className="btn-outline-success w-100" variant="outline" onClick={addFaq}>
                                        + Add FAQ
                                    </CButton>
                                </CCardBody>
                            </CCard>

                            {/* Category Schema */}
                            <CCard className="mb-4">
                                <CCardHeader>
                                    <strong>Structured Data (Schema)</strong>
                                </CCardHeader>
                                <CCardBody>
                                    {category.schemaMarkup.map((schemaText, idx) => (
                                        <div className="mb-3" key={idx}>
                                            <CFormTextarea
                                                rows={3}
                                                value={schemaText}
                                                onChange={(e) => handleSchemaChange(idx, e.target.value)}
                                                placeholder="Enter JSON-LD or custom schema text"
                                                className="form-textarea"
                                            />
                                            {category.schemaMarkup.length > 1 && (
                                                <CButton
                                                    color="danger"
                                                    size="sm"
                                                    variant="outline"
                                                    className="btn-outline-danger mt-2"
                                                    onClick={() => removeSchema(idx)}
                                                >
                                                    Remove
                                                </CButton>
                                            )}
                                        </div>
                                    ))}
                                    <CButton color="success" className="btn-outline-success w-100" variant="outline" onClick={addSchema}>
                                        + Add Schema
                                    </CButton>
                                </CCardBody>
                            </CCard>

                        </CCol>
                    </CRow>
                </div>
            </CForm>
        </>
    );
};

export default ProductCategoryUpdate;

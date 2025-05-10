import React, { useState, useEffect } from 'react';
import {
    CButton, CCard, CCardBody, CCardHeader,
    CCol, CForm, CFormInput, CFormLabel,
    CFormSelect, CFormTextarea, CFormText, CSpinner
} from '@coreui/react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchProductCategoryById, updateProductCategory } from '../../api/api';
import './productstyle.css';
import { Editor } from '@tinymce/tinymce-react';

const ProductCategoryUpdate = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    const [category, setCategory] = useState({
        title: '',
        slug: '',
        description: '',
        status: 'active',
        image: null,
        preview: null,
        metaTitle: '',
        metaDescription: '',
        metaKeywords: ''
    });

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
        } else {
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

    const validateForm = () => {
        const validationErrors = {};
        if (!category.title) validationErrors.title = 'Title is required';
        if (!category.slug) validationErrors.slug = 'Slug is required';
        if (!category.description) validationErrors.description = 'Description is required';

        setErrors(validationErrors);
        return Object.keys(validationErrors).length === 0;
    };

    const handleEditorChange = (content) => {
        setCategory((prev) => ({ ...prev, description: content }));
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;
        setLoading(true);
        setServerError('');

        const formData = new FormData();
        Object.entries(category).forEach(([key, value]) => {
            if (value && key !== 'preview') {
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
        const fetchCategory = async () => {
            try {
                const data = await fetchProductCategoryById(id);
                setCategory({
                    ...data.data,
                    preview: data.data.image ? `${APP_URL}/uploads/${data.data.image}` : null,
                });
            } catch (error) {
                setServerError('Failed to fetch category details.');
            } finally {
                setFetching(false);
            }
        };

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
        <div className="product-category-container">
            <CCard className="form-card">
                <CCardHeader className="form-header">Update Product Category</CCardHeader>
                <CCardBody>
                    {serverError && <p className="text-danger">{serverError}</p>}
                    {loading ? (
                        <div className="text-center py-5"><CSpinner color="primary" size="lg" /></div>
                    ) : (
                        <CForm>
                            <div className="form-grid">
                                <div className="form-section">
                                    <h5 className="section-title">Category Details</h5>
                                    <CFormLabel htmlFor="title">Title</CFormLabel>
                                    <CFormInput
                                        id="title"
                                        name="title"
                                        value={category.title}
                                        onChange={handleTitleChange}
                                        placeholder="Enter title"
                                    />
                                    {errors.title && <CFormText className="text-danger">{errors.title}</CFormText>}

                                    <CFormLabel htmlFor="slug" className="mt-3">Slug</CFormLabel>
                                    <CFormInput
                                        id="slug"
                                        name="slug"
                                        value={category.slug}
                                        onChange={handleInputChange}
                                        placeholder="Enter slug"
                                    />
                                    {errors.slug && <CFormText className="text-danger">{errors.slug}</CFormText>}

                                    <div className="dropzone mt-4">
                                        <label htmlFor="image">Upload Image</label>
                                        <div className="dropzone-box mt-2">
                                            <input
                                                type="file"
                                                name="image"
                                                id="image"
                                                accept="image/*"
                                                onChange={handleInputChange}
                                                className="dropzone-input"
                                            />
                                            {category.preview ? (
                                                <img src={category.preview} alt="Preview" className="image-preview" />
                                            ) : (
                                                <p>Drag & drop or click to upload</p>
                                            )}
                                        </div>
                                    </div>

                                    <CFormLabel htmlFor="description" className="mt-3">Description</CFormLabel>
                                    <Editor
                                        apiKey="xm2jl4fyvmnopu9ylxubcadd6h1xjveyxec2bk2mtk3536yq"
                                        value={category.description}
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
                                    {errors.description && <CFormText className="text-danger">{errors.description}</CFormText>}
                                </div>
                                <div className="form-section">
                                    <h5 className="section-title">SEO Details</h5>

                                    <CFormLabel htmlFor="metaTitle">Meta Title</CFormLabel>
                                    <CFormInput
                                        id="metaTitle"
                                        name="metaTitle"
                                        value={category.metaTitle}
                                        onChange={handleInputChange}
                                        placeholder="Enter meta title"
                                    />

                                    <CFormLabel htmlFor="metaKeywords" className="mt-3">Meta Keywords</CFormLabel>
                                    <CFormInput
                                        id="metaKeywords"
                                        name="metaKeywords"
                                        value={category.metaKeywords}
                                        onChange={handleInputChange}
                                        placeholder="Enter meta keywords"
                                    />

                                    <CFormLabel htmlFor="metaDescription" className="mt-3">Meta Description</CFormLabel>
                                    <CFormTextarea
                                        id="metaDescription"
                                        name="metaDescription"
                                        value={category.metaDescription}
                                        onChange={handleInputChange}
                                        rows={4}
                                        placeholder="Enter meta description"
                                    />

                                    <CFormLabel htmlFor="status" className="mt-3">Status</CFormLabel>
                                    <CFormSelect
                                        name="status"
                                        id="status"
                                        value={category.status}
                                        onChange={handleInputChange}
                                    >
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </CFormSelect>
                                </div>
                            </div>

                            <div className="form-actions mt-4">
                                <CButton color="primary" onClick={handleSubmit}>Update</CButton>
                                <CButton color="secondary" className="ms-2" onClick={() => navigate('/product-categories')}>Cancel</CButton>
                            </div>
                        </CForm>
                    )}
                </CCardBody>
            </CCard>
        </div>
    );
};

export default ProductCategoryUpdate;

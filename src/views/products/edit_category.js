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
        shortdescription:'',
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
        schema: [''],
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
        const updatedSchema = [...category.schema];
        updatedSchema[index] = value;
        setCategory((prev) => ({ ...prev, schema: updatedSchema }));
    };

    const addSchema = () => {
        setCategory((prev) => ({ ...prev, schema: [...prev.schema, ''] }));
    };

    const removeSchema = (index) => {
        const updatedSchema = [...category.schema];
        updatedSchema.splice(index, 1);
        setCategory((prev) => ({ ...prev, schema: updatedSchema }));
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

    const handleSubmit = async () => {
        if (!validateForm()) return;
        setLoading(true);
        setServerError('');

        const formData = new FormData();
        Object.entries(category).forEach(([key, value]) => {
            if (key === 'preview') return;
            if (key === 'faqs' || key === 'schema') {
              formData.append(key, JSON.stringify(value));
            } else if (Array.isArray(value)) {
              value.forEach(val => formData.append(key, val));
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
        const fetchCategory = async () => {
            try {
                const data = await fetchProductCategoryById(id);
                setCategory({
                    ...data.data,
                    extDescription: data.data.extdesc || '',
                    schema: data.data.schema || [''],
                    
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

                                <CFormLabel htmlFor="shortdescription" className="mt-3">Short Description</CFormLabel>
                                        <CFormTextarea
                                            id="shortdescription"
                                            name="shortdescription"
                                            value={category.shortdescription}
                                            onChange={handleInputChange}
                                            rows={4}
                                            placeholder="Enter Short description"
                                        />
                                        {errors.shortdescription && <CFormText className="text-danger">{errors.shortdescription}</CFormText>}

                                    <CFormLabel className="mt-3">Extra Short Description</CFormLabel>
                                        <Editor
                                        apiKey="xm2jl4fyvmnopu9ylxubcadd6h1xjveyxec2bk2mtk3536yq"
                                        value={category.extDescription}
                                        onEditorChange={handleExtDescriptionChange}
                                        init={{
                                            height: 400,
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

                                    <div className="dropzone mt-4">
                    <label htmlFor="image">Upload Category Icon</label>
                    <div className="dropzone-box mt-2">
                      <input
                        type="file"
                        name="categoryicon"
                        id="cimage"
                        accept="image/*"
                        onChange={handleInputChange}
                        className="dropzone-input"
                      />
                      {category.previewcateicon ? (
                        <img src={category.previewcateicon} alt="Preview" className="image-preview" />
                      ) : (
                        <p>Drag & drop or click to upload</p>
                      )}
                    </div>
                  </div>

                  <div className="dropzone mt-4">
                    <label htmlFor="image">Upload Featured Image</label>
                    <div className="dropzone-box mt-2">
                      <input
                        type="file"
                        name="featuredimage"
                        id="fimage"
                        accept="image/*"
                        onChange={handleInputChange}
                        className="dropzone-input"
                      />
                      {category.categoryfeaturedpreview ? (
                        <img src={category.categoryfeaturedpreview} alt="Preview" className="image-preview" />
                      ) : (
                        <p>Drag & drop or click to upload</p>
                      )}
                    </div>
                  </div>
                    <div className="dropzone mt-4">
                    <label htmlFor="aboutusimage">Upload About Us Image</label>

                    <div className="dropzone-box mt-2">
                    <input
                    type="file"
                    name="aboutusimage"
                    id="aboutusimage"
                    accept="image/*"
                    onChange={handleInputChange}
                    className="dropzone-input"
                    />

                    {category.aboutuspreview ? (
                    <img
                    src={category.aboutuspreview}
                    alt="Preview"
                    className="image-preview"
                    />
                    ) : (
                    <p>Drag & drop or click to upload</p>
                    )}
                    </div>
                    </div>
                    <div className="dropzone mt-4">
                    <label htmlFor="ctaimage">Upload CTA Image</label>

                    <div className="dropzone-box mt-2">
                    <input
                    type="file"
                    name="ctaimage"
                    id="ctaimage"
                    accept="image/*"
                    onChange={handleInputChange}
                    className="dropzone-input"
                    />

                    {category.ctapreview ? (
                    <img
                    src={category.ctapreview}
                    alt="Preview"
                    className="image-preview"
                    />
                    ) : (
                    <p>Drag & drop or click to upload</p>
                    )}
                    </div>
                    </div>

                            <div className="form-section">
                                <h5 className="section-title mt-4">FAQs</h5>
                                {category.faqs.map((faq, idx) => (
                                <div key={idx} className="mb-3">
                                <CFormLabel>Question #{idx + 1}</CFormLabel>
                                <CFormInput
                                value={faq.title}
                                onChange={(e) =>
                                handleFaqChange(idx, 'title', e.target.value)
                                }
                                placeholder="Enter Question"
                                className="mb-2"
                                />

                                <CFormLabel>Answer</CFormLabel>

                                <Editor
                                apiKey="xm2jl4fyvmnopu9ylxubcadd6h1xjveyxec2bk2mtk3536yq"
                                value={faq.description}
                                onEditorChange={(content) =>
                                handleFaqChange(idx, 'description', content)
                                }
                                init={{
                                height: 250,
                                menubar: true,
                                plugins: [
                                'advlist', 'autolink', 'lists', 'link', 'image',
                                'charmap', 'preview', 'anchor', 'searchreplace',
                                'visualblocks', 'code', 'fullscreen',
                                'insertdatetime', 'media', 'table', 'help', 'wordcount'
                                ],
                                toolbar:
                                'undo redo | blocks | bold italic | alignleft aligncenter alignright | ' +
                                'bullist numlist | link image | code fullscreen',
                                }}
                                />

                                <div className="text-end">
                                <CButton
                                color="danger"
                                size="sm"
                                className="mt-2"
                                variant="outline"
                                onClick={() => removeFaq(idx)}
                                disabled={category.faqs.length === 1}
                                >
                                Remove
                                </CButton>
                                </div>
                                </div>
                                ))}
                                <CButton color="info" onClick={addFaq} variant="outline" className="mt-2">+ Add FAQ</CButton>
                    <h5 className="section-title mt-4">Category Schema</h5>
                    {category.schema.map((schemaText, idx) => (
                        <div className="schema-box mb-3" key={idx}>
                            <CFormLabel>Schema</CFormLabel>
                            <CFormTextarea
                                rows={3}
                                value={schemaText}
                                onChange={(e) => handleSchemaChange(idx, e.target.value)}
                                placeholder="Enter category schema (JSON-LD or custom text)"
                            />
                            {category.schema.length > 1 && (
                                <CButton
                                    color="danger"
                                    size="sm"
                                    variant="outline"
                                    className="mt-2"
                                    onClick={() => removeSchema(idx)}
                                >
                                    Remove
                                </CButton>
                            )}
                        </div>
                    ))}
                    <CButton color="success" className="mt-2" variant="outline" onClick={addSchema}>
                        + Add More
                    </CButton>
                            </div>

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

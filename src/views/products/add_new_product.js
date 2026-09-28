import React, { useState, useEffect } from 'react';
import {
    CButton, CCard, CCardBody, CCardHeader,
    CForm, CFormInput, CFormLabel,
    CFormSelect, CFormTextarea, CFormText, CSpinner
} from '@coreui/react';
import { useNavigate } from 'react-router-dom';
import { createProduct, fetchProductCategories } from '../../api/api';
import './productstyle.css';
import { Editor } from '@tinymce/tinymce-react';

const CreateProduct = () => {
    const navigate = useNavigate();

    const [product, setProduct] = useState({
        title: '',
        slug: '',
        sku: '',
        brand: 'StoneDiscover',
        description: '',
        shortDescription: '',
        price: '',
        stock: '',
        category: '',
        subcategory: '',
        status: 'active',
        images: [],
        preview: [],
        metaTitle: '',
        metaDescription: '',
        metaKeywords: '',
        faqs: [{ title: '', description: '' }],
        specifications: [{ label: '', value: '' }],
        schemaMarkup: [''],
    });

    const [categories, setCategories] = useState([]);
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');
    const [loading, setLoading] = useState(false);
    const token = localStorage.getItem('token');

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        try {
            const res = await fetchProductCategories();
            setCategories(res.data || []);
        } catch (err) {
            console.error('Failed to load categories:', err);
        }
    };

    const generateSlug = (title) =>
        title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

    const handleInputChange = (e) => {
        const { name, value, files } = e.target;

        if (name === 'images') {
            const fileArray = Array.from(files);
            if (fileArray.length + product.images.length > 5) {
                setErrors((prev) => ({
                    ...prev,
                    images: 'You can upload a maximum of 5 images.'
                }));
                return;
            }


            setProduct((prev) => ({
                ...prev,
                images: [...prev.images, ...fileArray],
                preview: [...prev.preview, ...fileArray.map(file => URL.createObjectURL(file))]
            }));
        }
        else if (name === 'featuredimage') {
            const file = files[0];
            setProduct((prev) => ({
                ...prev,
                featuredimage: file,
                featuredimagepreview: file ? URL.createObjectURL(file) : prev.featuredimagepreview,
            }));
        }

        else if (name === 'category') {
            setProduct((prev) => ({ ...prev, category: value, subcategory: '' }));
        }
        else {
            setProduct((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleEditorChange = (content) => {
        setProduct((prev) => ({ ...prev, description: content }));
    };

    const handleTitleChange = (e) => {
        const title = e.target.value;
        setProduct((prev) => ({
            ...prev,
            title,
            slug: generateSlug(title),
        }));
    };

    const handleRemoveImage = (index) => {
        setProduct((prev) => {
            const newImages = [...prev.images];
            const newPreview = [...prev.preview];
            newImages.splice(index, 1);
            newPreview.splice(index, 1);
            return {
                ...prev,
                images: newImages,
                preview: newPreview,
            };
        });

        setErrors((prev) => ({
            ...prev,
            images: '',
        }));
    };

    const handleFaqChange = (index, field, value) => {
        const updatedFaqs = [...product.faqs];
        updatedFaqs[index][field] = value;
        setProduct((prev) => ({ ...prev, faqs: updatedFaqs }));
    };

    const addFaq = () => {
        setProduct((prev) => ({ ...prev, faqs: [...prev.faqs, { title: '', description: '' }] }));
    };

    const removeFaq = (index) => {
        const updatedFaqs = [...product.faqs];
        updatedFaqs.splice(index, 1);
        setProduct((prev) => ({ ...prev, faqs: updatedFaqs }));
    };

    const handleSpecChange = (index, field, value) => {
        const updatedSpecs = [...product.specifications];
        updatedSpecs[index][field] = value;
        setProduct((prev) => ({ ...prev, specifications: updatedSpecs }));
    };

    const addSpec = () => {
        setProduct((prev) => ({
            ...prev,
            specifications: [...prev.specifications, { label: '', value: '' }],
        }));
    };

    const removeSpec = (index) => {
        const updatedSpecs = [...product.specifications];
        updatedSpecs.splice(index, 1);
        setProduct((prev) => ({ ...prev, specifications: updatedSpecs }));
    };

    const handleSchemaChange = (index, value) => {
        const updatedSchema = [...product.schemaMarkup];
        updatedSchema[index] = value;
        setProduct((prev) => ({ ...prev, schemaMarkup: updatedSchema }));
    };

    const addSchema = () => {
        setProduct((prev) => ({ ...prev, schemaMarkup: [...prev.schemaMarkup, ''] }));
    };

    const removeSchema = (index) => {
        const updatedSchema = [...product.schemaMarkup];
        updatedSchema.splice(index, 1);
        setProduct((prev) => ({ ...prev, schemaMarkup: updatedSchema }));
    };

    const validateForm = () => {
        const validationErrors = {};
        if (!product.title) validationErrors.title = 'Product title is required';
        if (!product.slug) validationErrors.slug = 'Slug is required';
        if (!product.sku) validationErrors.sku = 'SKU is required';
        if (!product.description) validationErrors.description = 'Description is required';
        if (!product.price) validationErrors.price = 'Price is required';
        if (!product.stock) validationErrors.stock = 'Stock is required';
        if (!product.category) validationErrors.category = 'Category is required';
        if (product.images.length === 0) validationErrors.images = 'At least one image is required';

        setErrors(validationErrors);
        return Object.keys(validationErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);
        setServerError('');

        const formData = new FormData();
        Object.entries(product).forEach(([key, value]) => {
            if (key === 'preview') return;
            if (key === 'faqs' || key === 'specifications' || key === 'schemaMarkup') {
                formData.append(key, JSON.stringify(value));
            } else if (Array.isArray(value)) {
                value.forEach(val => formData.append(key, val));
            } else {
                formData.append(key, value);
            }
        });

        try {
            await createProduct(token, formData);
            navigate('/products');
        } catch (error) {
            setServerError(error.response?.data?.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    };

    const parentCategories = categories.filter(cat => !cat.parent);
    const subCategories = categories.filter(cat => {
        const parentId = cat.parent && typeof cat.parent === 'object' ? cat.parent._id : cat.parent;
        return parentId === product.category;
    });

    return (
        <div className="product-category-container">
            <CCard className="form-card">
                <CCardHeader className="form-header">Create Product</CCardHeader>
                <CCardBody>
                    {serverError && <p className="text-danger">{serverError}</p>}
                    {loading ? (
                        <div className="text-center py-5"><CSpinner color="primary" size="lg" /></div>
                    ) : (
                        <CForm onSubmit={handleSubmit}>
                            <div className="form-grid">
                                <div className="form-section">
                                    <h5 className="section-title">Product Details</h5>

                                    <CFormLabel htmlFor="title">Name</CFormLabel>
                                    <CFormInput
                                        id="title"
                                        name="title"
                                        value={product.title}
                                        onChange={handleTitleChange}
                                        placeholder="Enter product name"
                                    />
                                    {errors.title && <CFormText className="text-danger">{errors.title}</CFormText>}

                                    <CFormLabel htmlFor="slug" className="mt-3">Slug</CFormLabel>
                                    <CFormInput
                                        id="slug"
                                        name="slug"
                                        value={product.slug}
                                        onChange={handleInputChange}
                                        placeholder="Enter slug"
                                    />
                                    {errors.slug && <CFormText className="text-danger">{errors.slug}</CFormText>}

                                    <CFormLabel htmlFor="sku" className="mt-3">SKU</CFormLabel>
                                    <CFormInput
                                        id="sku"
                                        name="sku"
                                        value={product.sku}
                                        onChange={handleInputChange}
                                        placeholder="Enter SKU"
                                    />
                                    {errors.sku && <CFormText className="text-danger">{errors.sku}</CFormText>}

                                    <CFormLabel htmlFor="brand" className="mt-3">Brand</CFormLabel>
                                    <CFormInput
                                        id="brand"
                                        name="brand"
                                        value={product.brand}
                                        disabled
                                    />

                                    <CFormLabel htmlFor="price" className="mt-3">Price</CFormLabel>
                                    <CFormInput
                                        id="price"
                                        name="price"
                                        type="number"
                                        value={product.price}
                                        onChange={handleInputChange}
                                        placeholder="Enter price"
                                    />
                                    {errors.price && <CFormText className="text-danger">{errors.price}</CFormText>}

                                    <CFormLabel htmlFor="stock" className="mt-3">Stock</CFormLabel>
                                    <CFormInput
                                        id="stock"
                                        name="stock"
                                        type="number"
                                        value={product.stock}
                                        onChange={handleInputChange}
                                        placeholder="Enter stock quantity"
                                    />
                                    {errors.stock && <CFormText className="text-danger">{errors.stock}</CFormText>}

                                     <CFormLabel htmlFor="category" className="mt-3">Category</CFormLabel>
                                     <CFormSelect
                                         id="category"
                                         name="category"
                                         value={product.category}
                                         onChange={handleInputChange}
                                     >
                                         <option value="">Select a category</option>
                                         {parentCategories.map(cat => (
                                             <option key={cat._id} value={cat._id}>{cat.title}</option>
                                         ))}
                                     </CFormSelect>
                                     {errors.category && <CFormText className="text-danger">{errors.category}</CFormText>}

                                     <CFormLabel htmlFor="subcategory" className="mt-3">Subcategory</CFormLabel>
                                     <CFormSelect
                                         id="subcategory"
                                         name="subcategory"
                                         value={product.subcategory}
                                         onChange={handleInputChange}
                                         disabled={!product.category}
                                     >
                                         <option value="">Select a subcategory</option>
                                         {subCategories.map(cat => (
                                             <option key={cat._id} value={cat._id}>{cat.title}</option>
                                         ))}
                                     </CFormSelect>

                                    <div className="dropzone mt-4">
                                        <label htmlFor="images">Upload Images (Max 5)</label>
                                        <div className="dropzone-box mt-2">
                                            <input
                                                type="file"
                                                name="images"
                                                id="images"
                                                accept="image/*"
                                                multiple
                                                onChange={handleInputChange}
                                                className="dropzone-input"
                                            />
                                            {product.preview.length > 0 ? (
                                                <div className="image-preview-container">
                                                    {product.preview.map((img, idx) => (
                                                        <div className="preview-box" key={idx}>
                                                            <img src={img} alt={`Preview-${idx}`} className="image-preview" />
                                                            <button
                                                                type="button"
                                                                className="remove-image-button"
                                                                onClick={() => handleRemoveImage(idx)}
                                                            >
                                                                &times;
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p>Drag & drop or click to upload (Max 5 images)</p>
                                            )}
                                        </div>
                                    </div>
                                    {errors.images && <CFormText className="text-danger">{errors.images}</CFormText>}

                                    <CFormLabel htmlFor="shortDescription" className="mt-3">Short Description</CFormLabel>
                                    <CFormTextarea
                                        id="shortDescription"
                                        name="shortDescription"
                                        value={product.shortDescription}
                                        onChange={handleInputChange}
                                        rows={3}
                                        placeholder="Enter short description"
                                    />

                                    <CFormLabel htmlFor="description" className="mt-3">Description</CFormLabel>
                                    <Editor
                                        apiKey="xm2jl4fyvmnopu9ylxubcadd6h1xjveyxec2bk2mtk3536yq"
                                        value={product.description}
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
                                    <h5 className="section-title">SEO & Status</h5>

                                    <CFormLabel htmlFor="metaTitle">Meta Title</CFormLabel>
                                    <CFormInput
                                        id="metaTitle"
                                        name="metaTitle"
                                        value={product.metaTitle}
                                        onChange={handleInputChange}
                                        placeholder="Enter meta title"
                                    />

                                    <CFormLabel htmlFor="metaKeywords" className="mt-3">Meta Keywords</CFormLabel>
                                    <CFormInput
                                        id="metaKeywords"
                                        name="metaKeywords"
                                        value={product.metaKeywords}
                                        onChange={handleInputChange}
                                        placeholder="Enter meta keywords"
                                    />

                                    <CFormLabel htmlFor="metaDescription" className="mt-3">Meta Description</CFormLabel>
                                    <CFormTextarea
                                        id="metaDescription"
                                        name="metaDescription"
                                        value={product.metaDescription}
                                        onChange={handleInputChange}
                                        rows={4}
                                        placeholder="Enter meta description"
                                    />

                                    <CFormLabel htmlFor="status" className="mt-3">Status</CFormLabel>
                                    <CFormSelect
                                        name="status"
                                        id="status"
                                        value={product.status}
                                        onChange={handleInputChange}
                                    >
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </CFormSelect>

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
                                            {product.featuredimagepreview ? (
                                                <img src={product.featuredimagepreview} alt="Preview" className="image-preview" />
                                            ) : (
                                                <p>Drag & drop or click to upload</p>
                                            )}
                                        </div>
                                    </div>

                                    <h5 className="section-title mt-4">Product Specifications</h5>
                                    {product.specifications.map((spec, idx) => (
                                        <div className="specification-box mb-3" key={idx}>
                                            <CFormLabel>Label</CFormLabel>
                                            <CFormInput
                                                type="text"
                                                value={spec.label}
                                                onChange={(e) => handleSpecChange(idx, 'label', e.target.value)}
                                                placeholder="e.g., Color, Origin, Size"
                                            />
                                            <CFormLabel className="mt-2">Value</CFormLabel>
                                            <CFormInput
                                                type="text"
                                                value={spec.value}
                                                onChange={(e) => handleSpecChange(idx, 'value', e.target.value)}
                                                placeholder="e.g., High Quality Black Granite"
                                            />
                                            {product.specifications.length > 1 && (
                                                <CButton
                                                    color="danger"
                                                    size="sm"
                                                    variant="outline"
                                                    className="mt-2"
                                                    onClick={() => removeSpec(idx)}
                                                >
                                                    Remove
                                                </CButton>
                                            )}
                                        </div>
                                    ))}
                                    <CButton color="info" className="mt-2" variant="outline" onClick={addSpec}>
                                        + Add Specification
                                    </CButton>


                                    <h5 className="section-title mt-4">FAQs</h5>
                                    {product.faqs.map((faq, idx) => (
                                        <div className="faq-box mb-3" key={idx}>
                                            <CFormLabel>FAQ Title</CFormLabel>
                                            <CFormInput
                                                type="text"
                                                value={faq.title}
                                                onChange={(e) =>
                                                    handleFaqChange(idx, 'title', e.target.value)
                                                }
                                                placeholder="Enter FAQ title"
                                            />

                                            <CFormLabel className="mt-2">
                                                FAQ Description
                                            </CFormLabel>

                                            <Editor
                                                apiKey="xm2jl4fyvmnopu9ylxubcadd6h1xjveyxec2bk2mtk3536yq"
                                                value={faq.description}
                                                onEditorChange={(content) =>
                                                    handleFaqChange(idx, 'description', content)
                                                }
                                                init={{
                                                    height: 250,
                                                    menubar: false,
                                                    plugins: [
                                                        'lists',
                                                        'link',
                                                        'image',
                                                        'table',
                                                        'code',
                                                        'fullscreen'
                                                    ],
                                                    toolbar:
                                                        'undo redo | bold italic underline | ' +
                                                        'bullist numlist | alignleft aligncenter alignright | ' +
                                                        'link image | code fullscreen',
                                                }}
                                            />

                                            {product.faqs.length > 1 && (
                                                <CButton
                                                    color="danger"
                                                    size="sm"
                                                    className="mt-2"
                                                    onClick={() => removeFaq(idx)}
                                                >
                                                    Remove
                                                </CButton>
                                            )}
                                        </div>
                                    ))}

                                    <CButton color="warning" className="mt-2" variant="outline" onClick={addFaq}>
                                        + Add FAQ
                                    </CButton>

                                     <h5 className="section-title mt-4">Product Schema</h5>
                                    {product.schemaMarkup.map((schemaText, idx) => (
                                        <div className="schema-box mb-3" key={idx}>
                                            <CFormLabel>Schema</CFormLabel>
                                            <CFormTextarea
                                                rows={3}
                                                value={schemaText}
                                                onChange={(e) => handleSchemaChange(idx, e.target.value)}
                                                placeholder="Enter product schema (JSON-LD or custom text)"
                                            />
                                            {product.schemaMarkup.length > 1 && (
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

                            <div className="form-actions mt-4">
                                <CButton color="primary" type="submit">Create</CButton>
                                <CButton color="secondary" className="ms-2" onClick={() => navigate('/products')}>Cancel</CButton>
                            </div>
                        </CForm>
                    )}
                </CCardBody>
            </CCard>
        </div>
    );
};

export default CreateProduct;

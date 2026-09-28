import React, { useState, useEffect } from 'react';
import {
    CButton, CCard, CCardBody, CCardHeader,
    CForm, CFormInput, CFormLabel,
    CFormSelect, CFormTextarea, CFormText, CSpinner
} from '@coreui/react';
import { useNavigate, useParams } from 'react-router-dom';
import { updateProduct, fetchProductById, fetchProductCategories } from '../../api/api';
import './productstyle.css';
import { Editor } from '@tinymce/tinymce-react';

const UpdateProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const APP_URL = 'https://stonediscoveruk-apibackend.onrender.com';

    const [product, setProduct] = useState({
        title: '', slug: '', sku: '', brand: 'StoneDiscover',
        description: '', shortDescription: '', price: '', stock: '', category: '', subcategory: '',
        status: 'active', images: [], preview: [], existingImages: [],
        metaTitle: '', metaDescription: '', metaKeywords: '',
        faqs: [{ title: '', description: '' }],
        specifications: [{ label: '', value: '' }],
        schemaMarkup: ['']
    });

    const [categories, setCategories] = useState([]);
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');
    const [removedImages, setRemovedImages] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadCategories();
        loadProduct();
    }, []);

    const loadCategories = async () => {
        try {
            const res = await fetchProductCategories();
            setCategories(res.data || []);
        } catch (err) {
            console.error('Failed to load categories:', err);
        }
    };

    const loadProduct = async () => {
        try {
            const res = await fetchProductById(id);
            const data = res.data.data;
            setProduct(prev => ({
                ...prev,
                ...data,
                category: data.category?._id || data.category || '',
                subcategory: data.subcategory?._id || data.subcategory || '',
                existingImages: data.images || [],
                images: [],
                preview: [],
                schemaMarkup: data.schemaMarkup || ['']
            }));
        } catch (err) {
            console.error('Failed to load product:', err);
            setServerError('Failed to load product.');
        } finally {
            setLoading(false);
        }
    };

    const generateSlug = (title) =>
        title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

    const handleInputChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'images') {
            const fileArray = Array.from(files);
            const totalImages = fileArray.length + product.images.length + product.existingImages.filter(i => !removedImages.includes(i)).length;
            if (totalImages > 5) {
                setErrors(prev => ({ ...prev, images: 'You can upload a maximum of 5 images in total.' }));
                return;
            }
            setProduct(prev => ({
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
            }));
        }

        else if (name === 'category') {
            setProduct(prev => ({ ...prev, category: value, subcategory: '' }));
        }
        else {
            setProduct(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleTitleChange = (e) => {
        const title = e.target.value;
        setProduct(prev => ({ ...prev, title, slug: generateSlug(title) }));
    };

    const handleFaqChange = (index, field, value) => {
        const updatedFaqs = [...product.faqs];
        updatedFaqs[index][field] = value;
        setProduct(prev => ({ ...prev, faqs: updatedFaqs }));
    };

    const addFaq = () => {
        setProduct(prev => ({ ...prev, faqs: [...prev.faqs, { question: '', answer: '' }] }));
    };

    const removeFaq = (index) => {
        const updatedFaqs = [...product.faqs];
        updatedFaqs.splice(index, 1);
        setProduct(prev => ({ ...prev, faqs: updatedFaqs }));
    };


    const handleEditorChange = (content) => {
        setProduct(prev => ({ ...prev, description: content }));
    };


    const handleSpecChange = (index, field, value) => {
        const updatedSpecs = [...product.specifications];
        updatedSpecs[index][field] = value;
        setProduct(prev => ({ ...prev, specifications: updatedSpecs }));
      };
      
      const addSpec = () => {
        setProduct(prev => ({
          ...prev,
          specifications: [...prev.specifications, { label: '', value: '' }]
        }));
      };
      
      const removeSpec = (index) => {
        const updatedSpecs = [...product.specifications];
        updatedSpecs.splice(index, 1);
        setProduct(prev => ({ ...prev, specifications: updatedSpecs }));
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
            if (['preview', 'existingImages'].includes(key)) return;
          
            if (key === 'faqs' || key === 'specifications' || key === 'schemaMarkup') {
              formData.append(key, JSON.stringify(value));
            } else if (Array.isArray(value)) {
              value.forEach(val => formData.append(key, val));
            } else {
              formData.append(key, value);
            }
          });
          

        product.existingImages
            .filter(img => !removedImages.includes(img))
            .forEach(img => formData.append('existingImages', img));

        try {
            await updateProduct(token, id, formData);
            navigate('/products');
        } catch (error) {
            setServerError(error.response?.data?.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const files = Array.from(e.dataTransfer.files);
        const totalImages = files.length + product.images.length + product.existingImages.filter(i => !removedImages.includes(i)).length;
        if (totalImages > 5) {
            setErrors(prev => ({ ...prev, images: 'You can upload a maximum of 5 images in total.' }));
            return;
        }
        setProduct(prev => ({
            ...prev,
            images: [...prev.images, ...files],
            preview: [...prev.preview, ...files.map(file => URL.createObjectURL(file))]
        }));
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleRemoveImage = (idx) => {
        const updatedImages = [...product.images];
        const updatedPreview = [...product.preview];
        updatedImages.splice(idx, 1);
        updatedPreview.splice(idx, 1);
        setProduct(prev => ({ ...prev, images: updatedImages, preview: updatedPreview }));
    };

    const parentCategories = categories.filter(cat => !cat.parent);
    const subCategories = categories.filter(cat => {
        const parentId = cat.parent && typeof cat.parent === 'object' ? cat.parent._id : cat.parent;
        return parentId === product.category;
    });

    return (
        <div className="product-category-container">
            <CCard className="form-card">
                <CCardHeader className="form-header">Update Product</CCardHeader>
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
                                    <CFormInput id="title" name="title" value={product.title} onChange={handleTitleChange} placeholder="Enter product name" />
                                    {errors.title && <CFormText className="text-danger">{errors.title}</CFormText>}

                                    <CFormLabel className="mt-3" htmlFor="slug">Slug</CFormLabel>
                                    <CFormInput id="slug" name="slug" value={product.slug} onChange={handleInputChange} />
                                    {errors.slug && <CFormText className="text-danger">{errors.slug}</CFormText>}

                                    <CFormLabel className="mt-3" htmlFor="sku">SKU</CFormLabel>
                                    <CFormInput id="sku" name="sku" value={product.sku} onChange={handleInputChange} />
                                    {errors.sku && <CFormText className="text-danger">{errors.sku}</CFormText>}

                                    <CFormLabel className="mt-3" htmlFor="brand">Brand</CFormLabel>
                                    <CFormInput id="brand" name="brand" value={product.brand} readOnly />
                                    {errors.brand && <CFormText className="text-danger">{errors.brand}</CFormText>}

                                    <CFormLabel className="mt-3">Images</CFormLabel>
                                    <div
                                        className="image-drop-area"
                                        onDrop={handleDrop}
                                        onDragOver={handleDragOver}
                                    >
                                        <p>Drag and drop your images here or click to upload</p>
                                        <input
                                            type="file"
                                            name="images"
                                            accept="image/*"
                                            multiple
                                            onChange={handleInputChange}
                                            className="image-input"
                                            disabled={product.images.length + product.existingImages.filter(i => !removedImages.includes(i)).length >= 5}
                                        />
                                    </div>
                                    {errors.images && <CFormText className="text-danger">{errors.images}</CFormText>}

                                    <div className="image-list">
                                        {product.existingImages.filter(img => !removedImages.includes(img)).map((img, idx) => (
                                            <div className="image-item" key={`existing-${idx}`}>
                                                <img src={`${APP_URL}/uploads/${img}`} className="image-preview" alt="" />
                                                <button type="button" className="remove-btn" onClick={() => setRemovedImages(prev => [...prev, img])}>✖</button>
                                            </div>
                                        ))}
                                        {product.preview.map((img, idx) => (
                                            <div className="image-item" key={`preview-${idx}`}>
                                                <img src={img} className="image-preview" alt="" />
                                                <button type="button" className="remove-btn" onClick={() => handleRemoveImage(idx)}>✖</button>
                                            </div>
                                        ))}
                                    </div>

                                    <CFormLabel className="mt-3" htmlFor="shortDescription">Short Description</CFormLabel>
                                    <CFormTextarea 
                                        id="shortDescription" 
                                        name="shortDescription" 
                                        value={product.shortDescription || ''} 
                                        onChange={handleInputChange} 
                                        rows={3} 
                                        placeholder="Enter short description" 
                                    />

                                    <CFormLabel className="mt-3" htmlFor="description">Description</CFormLabel>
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

                                    <CFormLabel className="mt-3" htmlFor="price">Price</CFormLabel>
                                    <CFormInput id="price" name="price" type="number" value={product.price} onChange={handleInputChange} />
                                    {errors.price && <CFormText className="text-danger">{errors.price}</CFormText>}

                                    <CFormLabel className="mt-3" htmlFor="stock">Stock</CFormLabel>
                                    <CFormInput id="stock" name="stock" type="number" value={product.stock} onChange={handleInputChange} />
                                    {errors.stock && <CFormText className="text-danger">{errors.stock}</CFormText>}

                                    <CFormLabel className="mt-3" htmlFor="category">Category</CFormLabel>
                                    <CFormSelect id="category" name="category" value={product.category} onChange={handleInputChange}>
                                        <option value="">Select a category</option>
                                        {parentCategories.map(cat => (
                                            <option key={cat._id} value={cat._id}>{cat.title}</option>
                                        ))}
                                    </CFormSelect>
                                    {errors.category && <CFormText className="text-danger">{errors.category}</CFormText>}

                                    <CFormLabel className="mt-3" htmlFor="subcategory">Subcategory</CFormLabel>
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
                                </div>

                                <div className="form-section">
                                    <h5 className="section-title">SEO & Status</h5>
                                    <CFormLabel htmlFor="metaTitle">Meta Title</CFormLabel>
                                    <CFormInput id="metaTitle" name="metaTitle" value={product.metaTitle} onChange={handleInputChange} />

                                    <CFormLabel className="mt-3" htmlFor="metaKeywords">Meta Keywords</CFormLabel>
                                    <CFormInput id="metaKeywords" name="metaKeywords" value={product.metaKeywords} onChange={handleInputChange} />

                                    <CFormLabel className="mt-3" htmlFor="metaDescription">Meta Description</CFormLabel>
                                    <CFormTextarea id="metaDescription" name="metaDescription" value={product.metaDescription} onChange={handleInputChange} rows={4} />

                                    <CFormLabel className="mt-3" htmlFor="status">Status</CFormLabel>
                                    <CFormSelect name="status" id="status" value={product.status} onChange={handleInputChange}>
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
                                            {product.featuredimage ? (
                                                <img src={`${APP_URL}/uploads/${product.featuredimage}`} className="image-preview" alt="Preview" />
                                            ) : (
                                                <p>Drag & drop or click to upload</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="form-section">
                                        <h5 className="section-title mt-4">Specifications</h5>
                                        {product.specifications.map((spec, idx) => (
                                            <div key={idx} className="mb-3">
                                                <CFormLabel>Label</CFormLabel>
                                                <CFormInput
                                                    value={spec.label}
                                                    onChange={(e) =>
                                                        handleSpecChange(idx, 'label', e.target.value)
                                                    }
                                                    placeholder="e.g., Color"
                                                    className="mb-2"
                                                />
                                                <CFormLabel>Value</CFormLabel>
                                                <CFormInput
                                                    value={spec.value}
                                                    onChange={(e) =>
                                                        handleSpecChange(idx, 'value', e.target.value)
                                                    }
                                                    placeholder="e.g., High Quality Black Granite"
                                                />
                                                <div className="text-end">
                                                    <CButton
                                                        color="danger"
                                                        size="sm"
                                                        variant="outline"
                                                        className="mt-2"
                                                        onClick={() => removeSpec(idx)}
                                                        disabled={product.specifications.length === 1}
                                                    >
                                                        Remove
                                                    </CButton>
                                                </div>
                                            </div>
                                        ))}
                                        <CButton color="info" onClick={addSpec} className="mt-2" variant="outline">+ Add Specification</CButton>
                                    </div>


                                    <div className="form-section">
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
                                        <CButton color="warning" onClick={addFaq} className="mt-2" variant="outline">+ Add FAQ</CButton>
                                    </div>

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
                                <CButton color="primary" type="submit">Update</CButton>
                                <CButton color="secondary" className="ms-2" onClick={() => navigate('/products')}>Cancel</CButton>
                            </div>
                        </CForm>
                    )}
                </CCardBody>
            </CCard>
        </div>
    );
};

export default UpdateProduct;

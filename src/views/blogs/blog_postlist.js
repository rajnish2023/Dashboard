import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CCol, CRow, CButton, CTable, CTableBody, CTableDataCell, CTableHead, CTableHeaderCell, CTableRow,CInputGroup,CFormInput,CSpinner,CModal, CModalHeader, CModalBody,CFormSelect, 
  CModalFooter   } from '@coreui/react';
import { BlogPosts, deleteBlogPost , fetchUsers ,getUserProfile,transferBlogAuthor } from '../../api/api';  

const BlogPostList = () => {
  const [blogPosts, setBlogPosts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('token');  
   const [showConfirmModal, setShowConfirmModal] = useState(false);
   const [postToDelete, setPostToDelete] = useState(null);
   const [userRole, setUserRole] = useState('');

   const [authors, setAuthors] = useState([]);
   
   const [showTransferModal, setShowTransferModal] = useState(false);
  const [postToTransfer, setPostToTransfer] = useState(null);
  const [selectedAuthor, setSelectedAuthor] = useState("");

  const loadBlogPosts = async () => {
    try {
      const response = await BlogPosts(token);
      setLoading(true);
      if (Array.isArray(response.data)) {
        const sorted = [...response.data].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        setBlogPosts(sorted);
        setLoading(false);
      } else {
        setBlogPosts([]);
      }
    } catch (error) {
      console.error('Error fetching blog posts:', error);
    }
  };

  const loadUserRole = async () => {
      try {
        const response = await getUserProfile(token);
        console.log("User profile response:", response?.data?.role);
        setUserRole(response?.data?.role);
      } catch (error) {
        console.error("Error fetching user role:", error);
      }
    };
    
     const loadAuthors = async () => {
        try {
          const response = await fetchUsers();
          console.log("Authors response:", response?.data?.users);
          setAuthors(response?.data?.users || []);
        } catch (error) {
          console.error("Error loading authors:", error);
        }
      };

  useEffect(() => {
    loadBlogPosts();
    loadUserRole();
    loadAuthors();
  }, []);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

   
  const openDeleteModal = (postId) => {
    setPostToDelete(postId);
    setShowConfirmModal(true);
  };

  
  const confirmDelete = async () => {
    try {
      await deleteBlogPost(postToDelete);
      setShowConfirmModal(false);
      loadBlogPosts();
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

   const openTransferModal = (postId) => {
      setPostToTransfer(postId);
      setSelectedAuthor("");
      setShowTransferModal(true);
    };
  
    const handleTransferAuthor = async () => {
      try {
  
        if (!selectedAuthor) return;
        setLoading(true);
        await transferBlogAuthor(postToTransfer, selectedAuthor, token);
        setShowTransferModal(false);
        loadBlogPosts();
      } catch (error) {
        console.error("Transfer failed:", error);
      } finally {
        setLoading(false);
      }
    };

  // const handleDeletePost = async (postId) => {
  //   try {
  //     await deleteBlogPost(postId);
  //     loadBlogPosts();
  //   } catch (error) {
  //     console.error('Error deleting post:', error);
  //   }
  // };

  const filteredBlogPosts = blogPosts.filter((post) =>
    post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isAdmin = userRole === "superAdmin";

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

        <CModal visible={showConfirmModal} onClose={() => setShowConfirmModal(false)}>
                <CModalHeader closeButton>Confirm Delete</CModalHeader>
                <CModalBody>
                  Are you sure you want to delete this blog post?
                </CModalBody>
                <CModalFooter>
                  <CButton color="secondary" onClick={() => setShowConfirmModal(false)}>
                    Cancel
                  </CButton>
                  <CButton color="danger" onClick={confirmDelete}>
                    Delete
                  </CButton>
                </CModalFooter>
              </CModal>
               
               <CModal visible={showTransferModal} onClose={() => setShowTransferModal(false)}>
                       <CModalHeader closeButton>
                         Transfer Blog Author
                       </CModalHeader>
                       <CModalBody>
                         <label>Select New Author</label>
                         <CFormSelect
                           value={selectedAuthor}
                           onChange={(e) => setSelectedAuthor(e.target.value)}
                         >
                           <option value="">Select Author</option>
                           {authors.map((author) => (
                             <option key={author._id} value={author._id}>
                               {author.name}
                             </option>
                           ))}
               
                         </CFormSelect>
                       </CModalBody>
                       <CModalFooter>
                         <CButton color="secondary" onClick={() => setShowTransferModal(false)}>
                           Cancel
                         </CButton>
                         <CButton color="success" onClick={handleTransferAuthor}>
                           Transfer
                         </CButton>
                       </CModalFooter>
                     </CModal>
        
        <CRow>
      <CCol xs={6} className="d-flex justify-content-start">
        <CButton color="primary"><Link to="/blog-post/create" style={{textDecoration:"none",color:"#fff"}}>Create Blog Post</Link></CButton>
      </CCol>
      <CCol xs={6} className="d-flex justify-content-end">
        <CInputGroup>
          <CFormInput placeholder="Search blog posts..." value={searchTerm} onChange={handleSearchChange} />
        </CInputGroup>
      </CCol>

      <CCol xs={12} className="mt-4">
        <CTable striped hover>
          <CTableHead>
            <CTableRow>
              <CTableHeaderCell scope="col">#</CTableHeaderCell>
              <CTableHeaderCell scope="col">Title</CTableHeaderCell>
               
                  <CTableHeaderCell>Blog Post By</CTableHeaderCell>
                
              <CTableHeaderCell scope="col">Status</CTableHeaderCell>
              <CTableHeaderCell scope="col">Actions</CTableHeaderCell>
            </CTableRow>
          </CTableHead>
          <CTableBody>
            {filteredBlogPosts.map((post, index) => (
              <CTableRow key={post._id}>
                <CTableDataCell>{index + 1}</CTableDataCell>
                <CTableDataCell>{post.title.length > 30 ? post.title.substring(0,30) + "..." : post.title}</CTableDataCell>
                
                      <CTableDataCell>
                        {post?.author?.name || "Admin"}
                      </CTableDataCell>
                   
                <CTableDataCell>{post.status}</CTableDataCell>
                <CTableDataCell>
                <CButton href={`/blog-post/update/${post._id}`} className="mx-2" color="primary" variant="outline">Edit</CButton>
                <CButton href={`https://www.stonediscover.co.uk/blog/preview/${post.slug}`} target='_blank' className="mx-2" color="warning" variant="outline">Preview</CButton>
                  <CButton color="danger" onClick={() => openDeleteModal(post._id)}>Delete</CButton>
                 
                    <CButton color="info" className="mx-2" onClick={() => openTransferModal(post._id)}>
                      Transfer Author
                    </CButton>
                  
                </CTableDataCell>
              </CTableRow>
            ))}
          </CTableBody>
        </CTable>
      </CCol>
    </CRow>
    </>

  );
};

export default BlogPostList;

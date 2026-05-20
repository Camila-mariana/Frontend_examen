import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import Nav from '../components/Nav'
import PostsForm from '../components/PostsForm'
import ConfirmModal from '../components/ConfirmModal'

const posts = () => {
    const [posts, setPosts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [searchTerm, setSearchTerm] = useState('')
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 5
    const navigate = useNavigate()
    const token = localStorage.getItem('fakestore_token') || sessionStorage.getItem('fakestore_token')
    const filteredPosts = posts.filter((Posts) => {
        const query = searchTerm.trim().toLowerCase()
        if (!query) return true
        return [Posts.title, Posts.description, Posts.category]
            .join(' ')
            .toLowerCase()
            .includes(query)
    })
    const totalPages = Math.max(1, Math.ceil(filteredPosts.length / itemsPerPage))
    const startIndex = (currentPage - 1) * itemsPerPage
    const currentProducts = filteredPosts.slice(startIndex, startIndex + itemsPerPage)

    useEffect(() => {
        if (!token) {
            navigate('/')
            return
        }

        const fetchProducts = async () => {
            try {
                const response = await fetch('https://jsonplaceholder.typicode.com/posts')
                if (!response.ok) {
                    throw new Error('Error al cargar los posts')
                }

                const data = await response.json()
                setPosts(data.map((Posts) => ({ ...Posts, source: 'api' })))
            } catch (err) {
                setError(err.message || 'No se pudieron cargar los posts')
            } finally {
                setLoading(false)
            }
        }

        const fetchCategories = async () => {
            try {
                const response = await fetch('https://jsonplaceholder.typicode.com/posts')
                if (!response.ok) {
                    throw new Error('Error al cargar las categorías')
                }

                const data = await response.json()
                setCategories(data)
            } catch (err) {
                console.warn(err)
            }
        }

        fetchProducts()
        fetchCategories()
    }, [navigate, token])

    const handlePageChange = (page) => {
        setCurrentPage(page)
    }

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value)
        setCurrentPage(1)
    }

    const handleEditPosts = async (postsId) => {
        setPostsError('')
        setLoadingPostsDetail(true)

        const localProduct = posts.find((posts) => posts.id === postsId)
        if (localProduct) {
            setEditingPost(localProduct)
            setShowPostsForm(true)
            setLoadingPostsDetail(false)
            return
        }

        try {
            const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${postsId}`)
            if (!response.ok) {
                throw new Error('Error al cargar el posts')
            }

            const data = await response.json()
            setEditingPost({ ...data, source: 'api' })
            setShowPostsForm(true)
        } catch (err) {
            setPostsError(err.message || 'No se pudo cargar el posts')
        } finally {
            setLoadingPostsDetail(false)
        }
    }

    const handleUpdateProduct = async (formData) => {
        setPostsError('')
        setPostsSuccess('')
        setPostsSubmitting(true)

        const isLocalPosts = editingPosts?.source !== 'api'

        try {
            if (isLocalPosts) {
                setPosts((prev) =>
                    prev.map((p) =>
                        p.id === editingPosts.id ? { ...p, ...formData, source: p.source || 'local' } : p
                    )
                )
                setPostsSuccess('posts actualizado correctamente.')
                setShowPostsForm(false)
                setEditingPost(null)
                return
            }

            const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${editingPosts.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })

            if (!response.ok) {
                const text = await response.text()
                throw new Error(text || 'Error actualizando posts')
            }

            const data = await response.json()
            setPosts((prev) =>
                prev.map((p) => (p.id === editingPosts.id ? { ...data, source: 'api' } : p))
            )
            setPostsSuccess('posts actualizado correctamente.')
            setShowPostsForm(false)
            setEditingPost(null)
            console.log('fakestore updated Posts:', data)
        } catch (err) {
            setPostsError(err.message || 'No se pudo actualizar el posts')
        } finally {
            setPostsSubmitting(false)
        }
    }

    const handleDeletePosts = async (PostsId) => {
        setPostsToDelete(PostsId)
        setShowDeleteConfirm(true)
    }

    const confirmDeletePosts = async () => {
        if (!postsToDelete) return

        setPostsError('')
        setPostsSuccess('')
        setShowDeleteConfirm(false)

        try {
            const Posts = posts.find((p) => p.id === postsToDelete)
            if (Posts?.source !== 'api') {
                setPosts((prev) => prev.filter((p) => p.id !== postsToDelete))
                setPostsSuccess('posts eliminado correctamente.')
                setPostsToDelete(null)
                return
            }

            const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${postsToDelete}`, {
                method: 'DELETE'
            })

            if (!response.ok) {
                const text = await response.text()
                throw new Error(text || 'Error eliminando posts')
            }

            setPosts((prev) => prev.filter((p) => p.id !== postsToDelete))
            setPostsSuccess('posts eliminado correctamente.')
            setPostsToDelete(null)
        } catch (err) {
            setPostsError(err.message || 'No se pudo eliminar el posts')
            setPostsToDelete(null)
        }
    }

    const cancelDeletePosts = () => {
        setShowDeleteConfirm(false)
        setPostsToDelete(null)
    }

    const [showProductForm, setShowPostsForm] = useState(false)
    const [productSubmitting, setPostsSubmitting] = useState(false)
    const [postsError, setPostsError] = useState('')
    const [postsSuccess, setPostsSuccess] = useState('')
    const [editingPosts, setEditingPost] = useState(null)
    const [loadingPostsDetail, setLoadingPostsDetail] = useState(false)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [postsToDelete, setPostsToDelete] = useState(null)

    const handleCreateProduct = async (formData) => {
        setPostsError('')
        setPostsSuccess('')
        setPostsSubmitting(true)

        try {
            const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })

            if (!response.ok) {
                const text = await response.text()
                throw new Error(text || 'Error creando posts')
            }

            const data = await response.json()
            const newProduct = { ...data, source: 'local' }
            setPosts((prev) => [newProduct, ...(prev || [])])
            setPostsSuccess('posts creado correctamente. ID: ' + (newProduct.id || '—'))
            setShowPostsForm(false)
            setEditingPost(null)
            setCurrentPage(1)
        } catch (err) {
            setPostsError(err.message || 'No se pudo crear el posts')
        } finally {
            setPostsSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-slate-50">
            {token && <Nav />}

            <main className="container mx-auto px-4 py-8">
                <div className="mb-6 space-y-4">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h1 className="text-3xl font-semibold text-slate-900">posts</h1>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
                                <p className="text-sm text-slate-500">Total posts</p>
                                <p className="mt-1 text-xl font-semibold text-slate-900">{filteredPosts.length}</p>
                            </div>

                            <div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditingPost(null)
                                        setShowPostsForm((s) => !s)
                                    }}
                                    className="rounded-2xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
                                >
                                    Nuevo posts
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="max-w-xl">
                        <label htmlFor="Posts-search" className="sr-only">Buscar posts</label>
                        <input
                            id="Posts-search"
                            type="text"
                            value={searchTerm}
                            onChange={handleSearchChange}
                            placeholder="Buscar por título, descripción o categoría"
                            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>
                </div>
                {postsError && <div className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-rose-700">{postsError}</div>}
                {postsSuccess && <div className="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-emerald-700">{postsSuccess}</div>}

                {showProductForm && (
                    <PostsForm
                        initialData={editingPosts || {}}
                        onSubmit={editingPosts ? handleUpdateProduct : handleCreateProduct}
                        submitting={productSubmitting || loadingPostsDetail}
                        onClose={() => {
                            setShowPostsForm(false)
                            setEditingPost(null)
                        }}
                    />
                )}

                <ConfirmModal
                    title="Confirmar eliminación"
                    message="¿Estás seguro de que deseas eliminar este posts? Esta acción no se puede deshacer."
                    isOpen={showDeleteConfirm}
                    isDangerous={true}
                    onConfirm={confirmDeletePosts}
                    onCancel={cancelDeletePosts}
                />

                <div className="overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-slate-200">
                    <div className="border-b border-slate-200 px-6 py-4 bg-slate-100">
                        <h2 className="text-lg font-medium text-slate-900">Posts</h2>
                    </div>

                    <div className="p-4">
                        {loading ? (
                            <div className="flex items-center justify-center py-20 text-slate-500">Cargando posts...</div>
                        ) : error ? (
                            <div className="rounded-2xl bg-rose-50 px-4 py-6 text-rose-700">{error}</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-200 text-left">
                                    <thead className="bg-slate-50">
                                        <tr>
                                            <th className="px-6 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">IdUser</th>
                                            <th className="px-6 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Título</th>
                                            <th className="px-6 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Descripción</th>
                                             <th className="px-6 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500"></th>
                                            <th className="px-6 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 bg-white">
                                        {currentProducts.map((Posts) => (
                                            <tr key={Posts.id} className="hover:bg-slate-50">
                                            <td className="px-6 py-4 align-top text-sm text-slate-700 max-w-xl wrap-break-word">{Posts.userId}</td>
                                                <td className="px-6 py-4 align-top text-sm text-slate-700 max-w-xl wrap-break-word">{Posts.title}</td>
                                                <td className="px-6 py-4 align-top text-sm text-slate-600 max-w-2xl wrap-break-word">{Posts.body}</td>
                                                <td className="px-6 py-4 align-top text-sm text-slate-700">
                                                </td>
                                                <td className="px-6 py-4 align-top text-sm text-slate-700">
                                                    <div className="flex flex-wrap gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleEditPosts(Posts.id)}
                                                            disabled={loadingPostsDetail}
                                                            className="rounded-full w-full bg-blue-700 px-3 py-1 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                                                        >
                                                            Editar posts
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeletePosts(Posts.id)}
                                                            className="rounded-full w-full bg-red-600 px-3 py-1 text-white transition hover:bg-red-700"
                                                        >
                                                            Eliminar posts
                                                        </button>
                                                    </div>

                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                <div className="mt-6 flex flex-col gap-3 rounded-3xl bg-slate-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="text-sm text-slate-600">
                                        Página {currentPage} de {totalPages}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                                            disabled={currentPage === 1}
                                            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                                        >
                                            Anterior
                                        </button>

                                        {[...Array(totalPages)].map((_, index) => {
                                            const page = index + 1
                                            return (
                                                <button
                                                    key={page}
                                                    type="button"
                                                    onClick={() => handlePageChange(page)}
                                                    className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${currentPage === page
                                                        ? 'bg-indigo-800 text-white shadow-sm'
                                                        : 'bg-white text-slate-700 hover:bg-slate-100'
                                                        }`}
                                                >
                                                    {page}
                                                </button>
                                            )
                                        })}

                                        <button
                                            type="button"
                                            onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                                            disabled={currentPage === totalPages}
                                            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                                        >
                                            Siguiente
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    )
}

export default posts

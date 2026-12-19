
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './PostManagement.css'

const STORAGE_KEY = 'campusSpotlitPosts'

function readPosts() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function PostManagement() {
  const navigate = useNavigate()

  const [posts, setPosts] = useState(readPosts)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  const savePosts = (updatedPosts) => {
    setPosts(updatedPosts)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPosts))
  }

  const publishedCount = posts.filter(
    (post) => post.status !== 'Hidden'
  ).length

  const hiddenCount = posts.filter(
    (post) => post.status === 'Hidden'
  ).length

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const caption = String(post.caption || '').toLowerCase()
      const username = String(
        post.username || post.name || post.fullName || ''
      ).toLowerCase()

      const matchesSearch =
        caption.includes(search.toLowerCase()) ||
        username.includes(search.toLowerCase())

      const status = post.status === 'Hidden' ? 'Hidden' : 'Published'
      const matchesFilter = filter === 'All' || filter === status

      return matchesSearch && matchesFilter
    })
  }, [posts, search, filter])

  const togglePostStatus = (post) => {
    const updatedPosts = posts.map((item) =>
      item.id === post.id
        ? {
            ...item,
            status: item.status === 'Hidden' ? 'Published' : 'Hidden',
          }
        : item
    )

    savePosts(updatedPosts)
  }

  const deletePost = (post) => {
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete this post?'
    )

    if (!confirmed) return

    savePosts(posts.filter((item) => item.id !== post.id))
  }

  const getPostImage = (post) => {
    return post.image || post.imageUrl || post.photo || ''
  }

  const getPostAuthor = (post) => {
    return post.username || post.name || post.fullName || 'Unknown student'
  }

  return (
    <div className="post-admin-page">

      <header className="post-admin-header">
        <div>
          <button
            className="post-back-button"
            onClick={() => navigate('/admin')}
          >
            ← Back to Dashboard
          </button>

          <span className="post-eyebrow">CONTENT ADMINISTRATION</span>
          <h1>Post Management</h1>
          <p>Review, manage and moderate student posts.</p>
        </div>
      </header>

      {/* STATISTICS */}
      <section className="post-stats-grid">

        <div className="post-stat-card">
          <span>Total Posts</span>
          <strong>{posts.length}</strong>
          <small>Posts in this browser's storage</small>
        </div>

        <div className="post-stat-card">
          <span>Published Posts</span>
          <strong>{publishedCount}</strong>
          <small>Visible status</small>
        </div>

        <div className="post-stat-card">
          <span>Hidden Posts</span>
          <strong>{hiddenCount}</strong>
          <small>Hidden by admin</small>
        </div>

      </section>

      {/* POSTS CONTENT */}
      <section className="post-admin-content">

        <div className="post-content-heading">
          <div>
            <h2>Student Posts</h2>
            <p>Search and manage posts from your community.</p>
          </div>

          <span>{filteredPosts.length} posts</span>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="post-admin-toolbar">

          <input
            type="search"
            placeholder="Search by caption or student..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="All">All Posts</option>
            <option value="Published">Published</option>
            <option value="Hidden">Hidden</option>
          </select>

        </div>

        {/* POSTS GRID */}
        {filteredPosts.length > 0 ? (
          <div className="post-admin-grid">

            {filteredPosts.map((post) => {
              const image = getPostImage(post)
              const author = getPostAuthor(post)
              const isHidden = post.status === 'Hidden'

              return (
                <article
                  className="post-admin-card"
                  key={post.id}
                >

                  <div className="post-admin-image">
                    {image ? (
                      <img
                        src={image}
                        alt="Student post"
                      />
                    ) : (
                      <div className="post-no-image">
                        <span>▤</span>
                        <p>No image attached</p>
                      </div>
                    )}

                    <span
                      className={`post-status ${
                        isHidden ? 'hidden' : 'published'
                      }`}
                    >
                      {isHidden ? 'Hidden' : 'Published'}
                    </span>
                  </div>

                  <div className="post-admin-details">

                    <div className="post-author-row">
                      <div className="post-author-avatar">
                        {author.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <strong>{author}</strong>
                        <span>
                          {post.college || post.collegeName || 'Student'}
                        </span>
                      </div>
                    </div>

                    <p className="post-caption">
                      {post.caption || 'No caption provided.'}
                    </p>

                    <div className="post-admin-meta">
                      <span>
                        ♥ {post.likes ?? post.likesCount ?? 0} likes
                      </span>

                      <span>
                        {post.createdAt
                          ? new Date(post.createdAt).toLocaleDateString()
                          : 'Date unavailable'}
                      </span>
                    </div>

                    <div className="post-admin-actions">

                      <button
                        className="post-hide-button"
                        onClick={() => togglePostStatus(post)}
                      >
                        {isHidden ? 'Restore Post' : 'Hide Post'}
                      </button>

                      <button
                        className="post-delete-button"
                        onClick={() => deletePost(post)}
                      >
                        Delete
                      </button>

                    </div>

                  </div>
                </article>
              )
            })}

          </div>
        ) : (
          <div className="post-empty-state">
            <span>▤</span>
            <h3>No posts found</h3>
            <p>
              {posts.length === 0
                ? 'No posts are saved under the admin post storage key yet.'
                : 'Try another search or change the filter.'}
            </p>
          </div>
        )}

      </section>

      <footer className="post-admin-footer">
        Campus Spotlit · Post Moderation Panel
      </footer>

    </div>
  )
}

export default PostManagement

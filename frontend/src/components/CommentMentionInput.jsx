import { useMemo, useRef, useState } from 'react'
import './CommentMentionInput.css'

function findMentionAtCursor(text, cursor) {
  const match = text.slice(0, cursor).match(/(?:^|\s)@([a-zA-Z0-9._-]*)$/)
  if (!match) return null

  return {
    start: cursor - match[1].length - 1,
    end: cursor,
    query: match[1]
  }
}

export default function CommentMentionInput({
  value,
  onChange,
  people,
  placeholder,
  maxLength,
  className = ''
}) {
  const inputRef = useRef(null)
  const [mention, setMention] = useState(null)
  const activeMention = value ? mention : null

  const suggestions = useMemo(() => {
    if (!activeMention) return []
    const query = activeMention.query.toLowerCase()
    return people.filter(person =>
      person.username.toLowerCase().includes(query) ||
      person.name.toLowerCase().includes(query)
    )
  }, [activeMention, people])

  const handleChange = event => {
    const nextValue = event.target.value
    onChange(nextValue)
    setMention(findMentionAtCursor(nextValue, event.target.selectionStart))
  }

  const selectPerson = person => {
    if (!activeMention) return
    const replacement = `@${person.username} `
    const nextValue = `${value.slice(0, activeMention.start)}${replacement}${value.slice(activeMention.end)}`
    const cursor = activeMention.start + replacement.length
    onChange(nextValue)
    setMention(null)
    requestAnimationFrame(() => {
      inputRef.current?.focus()
      inputRef.current?.setSelectionRange(cursor, cursor)
    })
  }

  return (
    <div className="comment-mention-input-wrap">
      <input
        ref={inputRef}
        type="text"
        className={className}
        value={value}
        onChange={handleChange}
        onKeyDown={event => {
          if (event.key === 'Escape') setMention(null)
        }}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete="off"
        aria-label={placeholder}
        aria-autocomplete="list"
        aria-expanded={Boolean(activeMention)}
        aria-controls="comment-mention-suggestions"
      />
      {activeMention && (
        <div
          id="comment-mention-suggestions"
          className="comment-mention-suggestions"
          role="listbox"
          aria-label="People you follow"
        >
          {suggestions.length ? suggestions.map(person => (
            <button
              type="button"
              className="comment-mention-suggestion"
              key={person.username}
              role="option"
              aria-selected="false"
              onMouseDown={event => event.preventDefault()}
              onClick={() => selectPerson(person)}
            >
              <span>{person.name}</span>
              <small>@{person.username}</small>
            </button>
          )) : (
            <p className="comment-mention-empty">
              {people.length ? 'No followed people match.' : 'Follow students to tag them.'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

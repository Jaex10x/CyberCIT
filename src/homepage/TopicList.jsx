// The topics under a lesson, in order (see data/networkingLessons.js for the shape).
export default function TopicList({ topics }) {
  return (
    <ul className="tl-list">
      {topics.map((topic) => {
        const { title, note, items } = typeof topic === 'string' ? { title: topic } : topic
        return (
          <li key={title} className={items ? 'has-items' : undefined}>
            {note ? (
              <>
                <strong>{title}</strong>: {note}
              </>
            ) : (
              title
            )}
            {items && <TopicList topics={items} />}
          </li>
        )
      })}
    </ul>
  )
}

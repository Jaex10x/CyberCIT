import { useAccount } from '../lib/account.js'
import { loadExercises } from '../lib/exercises.js'
import { ROUTES } from '../routes.js'

// For pages that only make sense with an account.
export function AccountNeeded({ status, title }) {
  return (
    <div className="wrap page">
      <title>{`${title} | CyberCIT`}</title>
      <h1>{status === 'off' ? 'Accounts are not available right now' : title}</h1>
      {status === 'off' ? (
        <>
          <p className="lead">Try again later. Everything else works without an account.</p>
          <p><a className="button" href={ROUTES.topics}>See all topics</a></p>
        </>
      ) : (
        <>
          <p className="lead">It is saved in an account.</p>
          <p className="buttons">
            <a className="button" href={ROUTES.login}>Log in</a>
            <a className="link" href={ROUTES.signup}>Create a free account</a>
          </p>
        </>
      )}
    </div>
  )
}

export function ExercisesProblem() {
  const { user } = useAccount()
  return (
    <div className="wrap page">
      <h1>Your exercises did not load</h1>
      <p className="lead">Check your internet connection, then try again.</p>
      <button type="button" className="button" onClick={() => loadExercises(user.id)}>Try again</button>
    </div>
  )
}

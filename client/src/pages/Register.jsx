import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Input from '../components/Input'
import API from '../services/api'

function Register() {
const [formData, setFormData] = useState({
name: '',
email: '',
password: '',
})

const [error, setError] = useState('')
const [success, setSuccess] = useState('')
const [loading, setLoading] = useState(false)

function handleChange(event) {
const { name, value } = event.target

setFormData({
  ...formData,
  [name]: value,
})

setError('')
setSuccess('')

}

async function handleSubmit(event) {
event.preventDefault()

if (
  !formData.name.trim() ||
  !formData.email.trim() ||
  !formData.password
) {
  setError('Please fill in all fields.')
  return
}

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
  setError('Please enter a valid email address.')
  return
}

if (formData.password.length < 8) {
  setError('Password must contain at least 8 characters.')
  return
}

try {
  setError('')
  setSuccess('')
  setLoading(true)

  await API.post('/auth/register', {
    name: formData.name.trim(),
    email: formData.email.trim(),
    password: formData.password,
  })

  setSuccess('Account created successfully! You can now log in.')

  setFormData({
    name: '',
    email: '',
    password: '',
  })
} catch (err) {
  if (!err.response) {
    setError(
      'Unable to connect to the NEXUS server. Please check your connection and try again.'
    )
  } else if (err.response.status === 409) {
    setError(
      'An account with this email already exists. Please use another email.'
    )
  } else if (err.response.status >= 500) {
    setError(
      'The server is temporarily unavailable. Please try again later.'
    )
  } else {
    setError(
      err.response.data?.message ||
      'Registration failed. Please try again.'
    )
  }
} finally {
  setLoading(false)
}

}

return (
<div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
<div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-lg">

    <div className="text-center mb-8">
      <h1 className="text-3xl font-bold text-blue-600">
        NEXUS
      </h1>

      <p className="text-gray-500 mt-2">
        Create your account
      </p>
    </div>

    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        label="Full Name"
        type="text"
        placeholder="Enter your full name"
        name="name"
        value={formData.name}
        onChange={handleChange}
        required
      />

      <Input
        label="Email Address"
        type="email"
        placeholder="Enter your email"
        name="email"
        value={formData.email}
        onChange={handleChange}
        required
      />

      <Input
        label="Password"
        type="password"
        placeholder="Create a password (minimum 8 characters)"
        name="password"
        value={formData.password}
        onChange={handleChange}
        required
      />

      {error && (
        <p className="text-red-600 text-sm" role="alert">
          {error}
        </p>
      )}

      {success && (
        <p className="text-green-600 text-sm" role="status">
          {success}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition"
      >
        {loading ? 'Creating Account...' : 'Create Account'}
        {!loading && <ArrowRight size={20} />}
      </button>
    </form>

    <p className="text-center text-sm text-gray-500 mt-6">
      Already have an account?{' '}
      <Link
        to="/"
        className="text-blue-600 font-semibold hover:underline"
      >
        Login
      </Link>
    </p>

  </div>
</div>

)
}

export default Register
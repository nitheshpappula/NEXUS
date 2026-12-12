import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Input from '../components/Input'

function Register() {
const [formData, setFormData] = useState({
name: '',
email: '',
password: '',
})

const [error, setError] = useState('')

function handleChange(event) {
const { name, value } = event.target

setFormData({
  ...formData,
  [name]: value,
})

}

function handleSubmit(event) {
event.preventDefault()

if (!formData.name || !formData.email || !formData.password) {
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

setError('')
alert('Registration form validated successfully!')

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
        <p className="text-red-600 text-sm">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition"
      >
        Create Account
        <ArrowRight size={20} />
      </button>
    </form>

    <p className="text-center text-sm text-gray-500 mt-6">
      Already have an account?{' '}
      <Link to="/" className="text-blue-600 font-semibold hover:underline">
        Login
      </Link>
    </p>

  </div>
</div>

)
}

export default Register
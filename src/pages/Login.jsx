import React, { useState } from 'react'

const Login = () => {

  const [currentState, SetCurrentState] = useState('Sign Up')

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    // Handle login/signup logic here
    return false;
  }

  const toggleState = (newState) => {
    SetCurrentState(newState);
  }

  return (
    <form onSubmit={onSubmitHandler} className='flex flex-col items-center w-[90%] sm:max-w-96 m-auto mt-6 gap-4 text-gray-800'>
      <div className='inline-flex items-center gap-2 mb-2 mt-4'>
        <p className='prata-regular text-3xl'>{ currentState }</p>
        <hr className='border-none h-[1.5px] w-8 bg-gray-800' />
      </div>
      {currentState === 'Login' ? '' :<input type="text" className='w-full px-3 py-2 border border-gray-800' placeholder='Name' required /> }
      <input type="email" className='w-full px-3 py-2 border border-gray-800' placeholder='Email Address' required />
      <input type="password" className='w-full px-3 py-2 border border-gray-800' placeholder='Password' required />  
      <div className='w-full flex justify-between text-sm mt-[-8px]'>
        <p className='cursor-pointer'>Forgot password</p>
        {
          currentState === 'Login' ? <p onClick={(e)=>{e.preventDefault(); toggleState('Sign Up')}} className='cursor-pointer'>Create account</p> : <p onClick={(e)=>{e.preventDefault(); toggleState('Login')}} className='cursor-pointer'>Login Here</p>
        }
      </div>
      <button className='bg-black text-white font-light px-8 py-2 mt-4'>{currentState === 'Login' ? 'Sign In' : 'Sign Up'}</button>
    </form>
  )
}

export default Login
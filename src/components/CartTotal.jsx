import React from 'react'
import { useContext } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title'

/**
 * CartTotal
 * Optional coupon props:
 *   discountCode   – string, e.g. "SAVE20"
 *   discountAmount – number in INR
 *   finalTotal     – number in INR (server-provided post-discount total)
 */
const CartTotal = ({ discountCode, discountAmount, finalTotal }) => {
    const { currency, delivery_fee, getCartAmount } = useContext(ShopContext)
    const subtotal = getCartAmount()
    const hasDiscount = discountCode && discountAmount > 0
    const displayTotal = hasDiscount ? finalTotal : subtotal

  return (
    <div className='w-full'>
        <div className='text-2xl'>
            <Title text1={'CART'} text2={'TOTALS'} />
        </div>

        <div className='flex flex-col gap-2 mt-2 text-sm'>
            <div className='flex justify-between'>
                <p>Sub Total</p>
                <p>{currency} {subtotal}.00</p>
            </div>
            <hr />

            {hasDiscount && (
                <>
                    <div className='flex justify-between text-green-600 font-medium'>
                        <p>Discount ({discountCode})</p>
                        <p>- {currency} {discountAmount.toFixed(2)}</p>
                    </div>
                    <hr />
                </>
            )}

            <div className='flex justify-between'>
                <p>Shipping Fee</p>
                <p>{currency} {delivery_fee}.00</p>
            </div>
            <hr />
            <div className='flex justify-between'>
                <b>Total</b>
                <b>{currency} {displayTotal === 0 ? 0 : `${displayTotal}.00`}</b>
            </div>
        </div>
    </div>
  )
}

export default CartTotal
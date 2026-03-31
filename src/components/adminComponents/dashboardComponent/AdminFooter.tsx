import Link from 'next/link'
import React from 'react'

const AdminFooter = () => {
  return (
    <>
      <div className='adminFooter_wrap'>
        <p className='text'>&copy; {` ${new Date().getFullYear()}  YumDut. All rights reserved.`} </p>
        <p className="text">
          Design and development by&nbsp;
          <Link className="inline-flex items-center" target="_blank" href="https://www.altisinfonet.com/">
            <span className="text-[var(--sk-secondary-color)]">Altis Infonet Pvt. Ltd.</span>
          </Link>
        </p>
      </div>
    </>
  )
}

export default AdminFooter
"use client"
import React from 'react'

export default function Deletebtn(props : any) {
  return (
  <div>
      <button className="btn btn-danger" onClick={()=>{
        props.deleteFn(props.id)
        console.log('id is ', props.id)
      }}>delete</button>
    </div>
  )
}

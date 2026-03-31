import React from 'react';
import commonLoaderCss from "./commonLoader.module.css"

const CommonLoader = () => {
    return (
        <div className={`${commonLoaderCss.spinner} ${commonLoaderCss.center}`}>
            <div className={commonLoaderCss.spinner_blade}></div>
            <div className={commonLoaderCss.spinner_blade}></div>
            <div className={commonLoaderCss.spinner_blade}></div>
            <div className={commonLoaderCss.spinner_blade}></div>
            <div className={commonLoaderCss.spinner_blade}></div>
            <div className={commonLoaderCss.spinner_blade}></div>
            <div className={commonLoaderCss.spinner_blade}></div>
            <div className={commonLoaderCss.spinner_blade}></div>
            <div className={commonLoaderCss.spinner_blade}></div>
            <div className={commonLoaderCss.spinner_blade}></div>
            <div className={commonLoaderCss.spinner_blade}></div>
            <div className={commonLoaderCss.spinner_blade}></div>
        </div>
    )
}

export default CommonLoader
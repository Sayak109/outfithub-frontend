import ProductLoaderCss from "./ProductLoader.module.css"

const ProductLoader = () => {
    return (
        <div className={ProductLoaderCss.loader}>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
        </div>

    )
}

export default ProductLoader
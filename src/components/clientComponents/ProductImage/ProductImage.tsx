export const ProductImage: React.FC<{ images: any; name: string }> = ({ images, name }) => {
    const mainImage = images.find((img: any) => img.main_image) || images[0];

    return (
        <div className="relative w-16 h-16 bg-gray-100 rounded-lg overflow-hidden group">
            <img
                src="https://images.pexels.com/photos/298863/pexels-photo-298863.jpeg"
                alt={name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300" />
        </div>
    );
};
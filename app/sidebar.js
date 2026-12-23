"use client"; 
import profileImage from "./assets/images/profile_image.jpg";



function BoundingBox({children}) {
    return (
        <div className="flex-container sidebar">{children}</div>
    )
}

function ProfilePicture() {
    return (
        <img src={profileImage.src} alt="User Profile picture" className="avatar"/>
    )
}


export default function Sidebar({children}) {
    return (
        <BoundingBox>
            <ProfilePicture/>
        </BoundingBox>
    );
}
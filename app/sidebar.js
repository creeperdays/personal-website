"use client"; 
import profileImage from "./assets/images/profile_image.jpg";
import profileV2 from "./assets/images/profile_v2.jpeg";



function BoundingBox({children}) {
    return (
        <div className="flex-container sidebar">{children}</div>
    );
}

function ProfilePicture() {
    return (
        <div className="avatar-swap">
            <img src={profileImage.src} alt="Sabeer Nayyar" className="avatar avatar--base" />
            <img src={profileV2.src} alt="" aria-hidden="true" className="avatar avatar--hover" />
        </div>
    );
}


export default function Sidebar({children}) {
    return (
        <BoundingBox>
            <ProfilePicture/>
        </BoundingBox>
    );
}
"use client"; 
import profileImage from "./assets/images/profile_image.jpg";
import profileV2 from "./assets/images/profile_v2.jpeg";
import {siGithub} from 'simple-icons'; 



function BoundingBox({children}) {
    return (
        <div className="flex-container sidebar">{children}</div>
    );
}

function BrandIcon({ icon, size = 24, color = 'currentColor' }) {
  return (
    <svg
      className="navbar__link"
      role="img"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={color}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{icon.title}</title>
      <path d={icon.path} />
    </svg>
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

export function LinkedinIcon({ size = 24, color = 'currentColor', ...props }) {
  return (
    <svg
      className="navbar__link"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function Links() {
    return (
        <div style={{ display: 'flex', gap: '10px' }}>
            <a href="https://github.com/creeperdays">
              <BrandIcon icon={siGithub} size={22}/>
            </a>
            <a href="https://www.linkedin.com/in/sabeer-nayyar-ba9631251/">
              <LinkedinIcon/>
            </a>
        </div>
    );
    
}




export default function Sidebar({children}) {
    return (
        <BoundingBox>
            <ProfilePicture/>
            <Links/>
        </BoundingBox>
    );
}
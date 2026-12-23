
function NavbarItem({item, home}) {
    if (home) {
        return (
        <li> <a className="navbar__link" href={`/`}>{item}</a></li>
        )
    }
    return (
        <li> <a className="navbar__link" href={`/${item}`}>{item}</a></li>
    )
}

function NavbarCenter() {
    
}

function NavbarLeft(){
    return (
        <div>
            <ul className="navbar-left">
                 <NavbarItem item="Sabeer Nayyar" home={true}/>
            </ul>
           
        </div>
    )
}

function NavbarRight() {
    return (
        <div>
            <ul className="navbar-right">
                 <NavbarItem item="About" home={false}/>
                 <NavbarItem item="Projects" home={false}/>
                 <NavbarItem item="Posts" home={false}/>
            </ul>
           
        </div>
    )
}


export default function Navbar() {

    return (
    <header>
        <nav className="navbar">
            <NavbarLeft/>
            <NavbarRight/>
        </nav>
    </header>
    )
}
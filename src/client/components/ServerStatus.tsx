import { useEffect, useState } from "react"

export const ServerStatus = () => {
    
    const [status, setStatus] = useState<string>('')

    useEffect(() => {
        fetch('/api/health')
            .then(res => res.json())
            .then(data => setStatus(data))
            .catch(err => console.log("Error "+ err))
    }, [])

    return (
        <div>
            <h1 className="text-lg text-center">Server Status</h1>
            <p className="text-center text-orange-400">{status}</p>
        </div>
    )
}
import { getAuth, signInWithPopup, signOut, GoogleAuthProvider } from "firebase/auth";
import fireBaseApp from "./firebaseConfig";


const provider = new GoogleAuthProvider();
const auth = getAuth(fireBaseApp);

const GoogleAuthHandler = async () => {
    try {
        // Sign out the user
        await signOut(auth);
        console.log('User signed out successfully');

        // Proceed to sign in with Google
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        console.log('User signed in:', user);
        return user; // Return user data here
    } catch (error: any) {
        const errorCode = error.code;
        const errorMessage = error.message;
        console.error('Error Code:', errorCode, 'Message:', errorMessage);
        return null; // Return null or handle the error as needed
    }
}

export default GoogleAuthHandler;

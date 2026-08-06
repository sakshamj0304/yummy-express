import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { X } from 'lucide-react';
import { motion } from 'framer-motion';

const SECURITY_QUESTIONS = [
  "What is your pet's name?",
  "In what city were you born?",
  "What is your favorite food?",
  "What was the name of your first school?",
  "What is your mother's maiden name?"
];

export default function CustomerLogin() {
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState(SECURITY_QUESTIONS[0]);
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });

        if (signUpError) throw signUpError;

        if (data.user) {
          // 1. Create Profile
          await supabase.from('profiles').insert([{
            id: data.user.id,
            full_name: fullName,
            role: 'customer'
          }]);

          // 2. Save Security Question
          await supabase.from('user_security').insert([{
            user_id: data.user.id,
            question: securityQuestion,
            answer: securityAnswer
          }]);
        }
        
        setSuccess('Account created successfully! Please sign in.');
        setMode('signin');
        setPassword('');
      } 
      else if (mode === 'signin') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) throw signInError;
        
        navigate('/'); // Go back to home after login
      }
      else if (mode === 'forgot') {
        // Find their question first if they haven't seen it yet
        if (!securityQuestion || securityQuestion === SECURITY_QUESTIONS[0] && !securityAnswer) {
            const { data, error: qError } = await supabase.rpc('get_security_question', { email_address: email });
            if (qError || !data) {
                throw new Error("Could not find security question for this email.");
            }
            setSecurityQuestion(data);
            setSuccess("Question found! Please answer it below.");
        } else {
            // They are submitting the answer
            if (!newPassword || !securityAnswer) {
                throw new Error("Please fill in the answer and new password.");
            }
            
            const { data, error: resetError } = await supabase.rpc('reset_password_with_answer', {
                email_address: email,
                security_answer: securityAnswer,
                new_password: newPassword
            });
            
            if (resetError || !data) {
                throw new Error("Incorrect answer or could not reset password.");
            }
            
            setSuccess("Password reset successfully! You can now sign in.");
            setMode('signin');
            setPassword('');
            setNewPassword('');
            setSecurityAnswer('');
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  // Close modal when clicking outside is simulated by navigating back
  const handleClose = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen flex bg-black relative font-inter overflow-hidden">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1920&q=80")' }}
      />
      <div className="absolute inset-0 bg-black/60 z-0 backdrop-blur-[2px]" onClick={handleClose} />

      {/* Right Side Drawer */}
      <motion.div 
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="absolute top-0 right-0 h-full w-full md:w-[450px] bg-white z-10 flex flex-col shadow-2xl"
      >
        <div className="flex-1 overflow-y-auto px-6 py-8 md:px-10 md:py-10">
          
          <button onClick={handleClose} className="mb-8 text-gray-500 hover:text-black transition-colors">
            <X size={24} />
          </button>

          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-3xl font-bold font-poppins text-black mb-1">
                {mode === 'signin' ? 'Login' : mode === 'signup' ? 'Sign up' : 'Reset Password'}
              </h1>
              <p className="text-sm">
                {mode === 'signin' ? (
                  <>
                    <span className="text-gray-500">or </span>
                    <button onClick={() => { setMode('signup'); setError(''); setSuccess(''); }} className="text-brand-red font-semibold hover:underline">
                      create an account
                    </button>
                  </>
                ) : mode === 'signup' ? (
                  <>
                    <span className="text-gray-500">or </span>
                    <button onClick={() => { setMode('signin'); setError(''); setSuccess(''); }} className="text-brand-red font-semibold hover:underline">
                      login to your account
                    </button>
                  </>
                ) : (
                  <button onClick={() => { setMode('signin'); setError(''); setSuccess(''); }} className="text-brand-red font-semibold hover:underline">
                    Back to login
                  </button>
                )}
              </p>
              <div className="w-8 h-0.5 bg-black mt-4"></div>
            </div>
            
            {/* Swiggy-like Illustration (using a nice food bowl image) */}
            <div className="relative">
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-gray-100 shadow-sm">
                <img 
                  src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=150&q=80" 
                  alt="Food" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

        <form onSubmit={handleAuth} className="space-y-6">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm text-center font-medium border border-red-100">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-50 text-green-600 p-3 rounded-md text-sm text-center font-medium border border-green-100">
              {success}
            </div>
          )}

          <div className="border border-gray-300 rounded-md overflow-hidden bg-white">
            {/* Full Name for Signup */}
            {mode === 'signup' && (
              <div className="relative border-b border-gray-300">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 pt-6 pb-2 text-base text-black bg-transparent focus:outline-none focus:bg-red-50/30 peer"
                  placeholder=" "
                  required
                />
                <label className="absolute left-4 top-4 text-gray-500 text-sm transition-all duration-200 peer-focus:-translate-y-3 peer-focus:text-xs peer-focus:text-brand-red peer-[:not(:placeholder-shown)]:-translate-y-3 peer-[:not(:placeholder-shown)]:text-xs">
                  Full Name
                </label>
              </div>
            )}

            {/* Email */}
            <div className={`relative ${mode === 'signin' || mode === 'signup' ? 'border-b border-gray-300' : ''}`}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 pt-6 pb-2 text-base text-black bg-transparent focus:outline-none focus:bg-red-50/30 peer"
                placeholder=" "
                required
              />
              <label className="absolute left-4 top-4 text-gray-500 text-sm transition-all duration-200 peer-focus:-translate-y-3 peer-focus:text-xs peer-focus:text-brand-red peer-[:not(:placeholder-shown)]:-translate-y-3 peer-[:not(:placeholder-shown)]:text-xs">
                Email Address
              </label>
            </div>

            {/* Password */}
            {(mode === 'signin' || mode === 'signup') && (
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 pt-6 pb-2 text-base text-black bg-transparent focus:outline-none focus:bg-red-50/30 peer"
                  placeholder=" "
                  required
                />
                <label className="absolute left-4 top-4 text-gray-500 text-sm transition-all duration-200 peer-focus:-translate-y-3 peer-focus:text-xs peer-focus:text-brand-red peer-[:not(:placeholder-shown)]:-translate-y-3 peer-[:not(:placeholder-shown)]:text-xs">
                  Password
                </label>
              </div>
            )}
          </div>



          {/* Security Question for Signup */}
          {mode === 'signup' && (
            <div className="border border-gray-300 rounded-md overflow-hidden bg-white mt-4">
              <div className="relative border-b border-gray-300">
                <select 
                  value={securityQuestion}
                  onChange={(e) => setSecurityQuestion(e.target.value)}
                  className="w-full px-4 pt-6 pb-2 text-sm text-black bg-transparent focus:outline-none focus:bg-red-50/30 appearance-none"
                >
                  {SECURITY_QUESTIONS.map(q => <option key={q} value={q}>{q}</option>)}
                </select>
                <label className="absolute left-4 top-2 text-brand-red text-xs">
                  Security Question
                </label>
              </div>
              <div className="relative">
                <input
                  type="text"
                  value={securityAnswer}
                  onChange={(e) => setSecurityAnswer(e.target.value)}
                  className="w-full px-4 pt-6 pb-2 text-base text-black bg-transparent focus:outline-none focus:bg-red-50/30 peer"
                  placeholder=" "
                  required
                />
                <label className="absolute left-4 top-4 text-gray-500 text-sm transition-all duration-200 peer-focus:-translate-y-3 peer-focus:text-xs peer-focus:text-brand-red peer-[:not(:placeholder-shown)]:-translate-y-3 peer-[:not(:placeholder-shown)]:text-xs">
                  Your Answer
                </label>
              </div>
            </div>
          )}

          {/* Forgot Password Flow */}
          {mode === 'forgot' && success && securityQuestion && (
            <div className="border border-gray-300 rounded-md overflow-hidden bg-white mt-4">
              <div className="p-4 bg-gray-50 border-b border-gray-300">
                <label className="block text-xs text-brand-red mb-1">Security Question</label>
                <p className="text-sm text-black">{securityQuestion}</p>
              </div>
              <div className="relative border-b border-gray-300">
                <input
                  type="text"
                  value={securityAnswer}
                  onChange={(e) => setSecurityAnswer(e.target.value)}
                  className="w-full px-4 pt-6 pb-2 text-base text-black bg-transparent focus:outline-none focus:bg-red-50/30 peer"
                  placeholder=" "
                  required
                />
                <label className="absolute left-4 top-4 text-gray-500 text-sm transition-all duration-200 peer-focus:-translate-y-3 peer-focus:text-xs peer-focus:text-brand-red peer-[:not(:placeholder-shown)]:-translate-y-3 peer-[:not(:placeholder-shown)]:text-xs">
                  Your Answer
                </label>
              </div>
              <div className="relative">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 pt-6 pb-2 text-base text-black bg-transparent focus:outline-none focus:bg-red-50/30 peer"
                  placeholder=" "
                  required
                />
                <label className="absolute left-4 top-4 text-gray-500 text-sm transition-all duration-200 peer-focus:-translate-y-3 peer-focus:text-xs peer-focus:text-brand-red peer-[:not(:placeholder-shown)]:-translate-y-3 peer-[:not(:placeholder-shown)]:text-xs">
                  New Password
                </label>
              </div>
            </div>
          )}

          {mode === 'signin' && (
             <div className="flex justify-start -mt-2">
                <button 
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setError('');
                    setSuccess('');
                    setSecurityQuestion('');
                  }}
                  className="text-xs font-semibold text-gray-500 hover:text-black transition-colors"
                >
                  Forgot Password?
                </button>
             </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-red hover:bg-red-700 text-white font-poppins font-bold py-3.5 px-4 transition-colors disabled:opacity-70 flex justify-center items-center shadow-md uppercase tracking-wider"
          >
            {loading ? 'Processing...' : (
              mode === 'signin' ? 'Login' : 
              mode === 'signup' ? 'Create Account' : 
              (!securityQuestion || !success) ? 'Find Question' : 'Reset Password'
            )}
          </button>


          <p className="text-[10px] text-gray-500 font-medium">
            By clicking on Login, I accept the <a href="#" className="text-black hover:underline font-semibold">Terms & Conditions</a> & <a href="#" className="text-black hover:underline font-semibold">Privacy Policy</a>
          </p>
        </form>
        </div>
      </motion.div>
    </div>
  );
}

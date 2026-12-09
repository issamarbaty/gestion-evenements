<?php
namespace App\Http\Controllers;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
class ProfilOrganisateurController extends Controller
{
    public function update(Request $request)
    {
        $user = $request->user();
        abort_unless($user->role === 'organisateur', 403);
        $d = $request->validate([
            'nom' => ['required','string','max:255'],
            'email' => ['required','email','max:255',Rule::unique('users','email')->ignore($user->id)],
            'telephone' => ['nullable','regex:/^0\d{9}$/'],
            'photo' => ['nullable','image','mimes:jpg,jpeg,png,webp','max:4096'],
            'password' => ['nullable','string','min:8','max:72','confirmed'],
            'current_password' => ['required_with:password','nullable','string'],
        ]);
        if (!empty($d['password']) && !Hash::check($d['current_password'], $user->password)) {
            throw ValidationException::withMessages(['current_password'=>['Mot de passe actuel incorrect.']]);
        }
        $user->name = $d['nom']; $user->email = $d['email']; $user->telephone = $d['telephone'] ?? null;
        if (!empty($d['password'])) $user->password = Hash::make($d['password']);
        $old = $user->photo; $new = null;
        if ($request->hasFile('photo')) { $new = $request->file('photo')->store('organisateurs','public'); $user->photo = $new; }
        try { $user->save(); } catch (\Throwable $e) { if ($new) Storage::disk('public')->delete($new); throw $e; }
        if ($new && $old) Storage::disk('public')->delete($old);
        return response()->json(['utilisateur'=>(new UserResource($user->fresh()))->resolve()]);
    }
}

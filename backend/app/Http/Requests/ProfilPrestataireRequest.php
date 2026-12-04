<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProfilPrestataireRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        return $user && $user->role === User::ROLE_PRESTATAIRE;
    }

    public function rules(): array
    {
        return [
            'nomComplet' => ['required', 'string', 'max:120'],
            'entreprise' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:150', Rule::unique('users', 'email')->ignore($this->user()->id)],
            'telephone' => ['required', 'regex:/^0\d{9}$/'],
            'description' => ['nullable', 'string', 'max:2000'],
            'inclus' => ['nullable', 'string', 'max:1500'],
            'specialites' => ['nullable', 'string', 'max:1500'],
            'options' => ['nullable', 'string', 'max:1500'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'retirerPhoto' => ['nullable', 'boolean'],
        ];
    }
}

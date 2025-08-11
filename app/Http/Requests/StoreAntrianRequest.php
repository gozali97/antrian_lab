<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAntrianRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'nik' => [
                'required',
                'string',
                'size:16',
                'regex:/^[0-9]+$/',
                Rule::unique('antrian', 'nik')->where(function ($query) {
                    return $query->whereDate('waktu_daftar', today())
                                ->whereIn('status', ['menunggu', 'dipanggil', 'sedang_diperiksa']);
                })
            ],
            'nama' => [
                'required',
                'string',
                'max:255',
                'regex:/^[a-zA-Z\s]+$/'
            ],
            'tanggal_lahir' => [
                'required',
                'date',
                'after:1900-01-01'
            ],
            'jenis_kelamin' => [
                'required',
                'in:L,P'
            ],
            'alamat' => [
                'required',
                'string',
                'max:500'
            ],
            'no_hp' => [
                'required',
                'string',
                'regex:/^[0-9+\-\s]+$/',
                'min:10',
                'max:15'
            ],
            'jenis_pemeriksaan_id' => [
                'required',
                'exists:jenis_pemeriksaan,id'
            ],
            'keluhan' => [
                'nullable',
                'string',
                'max:1000'
            ],
            'riwayat_penyakit' => [
                'nullable',
                'string',
                'max:1000'
            ],
            'alergi_obat' => [
                'nullable',
                'string',
                'max:500'
            ],
            'kontak_darurat_nama' => [
                'nullable',
                'string',
                'max:255'
            ],
            'kontak_darurat_hp' => [
                'nullable',
                'string',
                'regex:/^[0-9+\-\s]+$/',
                'min:10',
                'max:15'
            ],
            'prioritas' => [
                'sometimes',
                'in:normal,urgent,emergency'
            ]
        ];
    }

    /**
     * Get custom error messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'nik.required' => 'NIK wajib diisi.',
            'nik.size' => 'NIK harus terdiri dari 16 digit.',
            'nik.regex' => 'NIK hanya boleh berisi angka.',
            'nik.unique' => 'NIK sudah terdaftar dalam antrian hari ini.',
            'nama.required' => 'Nama wajib diisi.',
            'nama.regex' => 'Nama hanya boleh berisi huruf dan spasi.',
            'tanggal_lahir.required' => 'Tanggal lahir wajib diisi.',
            'tanggal_lahir.before' => 'Tanggal lahir harus sebelum hari ini.',
            'tanggal_lahir.after' => 'Tanggal lahir tidak valid.',
            'jenis_kelamin.required' => 'Jenis kelamin wajib dipilih.',
            'jenis_kelamin.in' => 'Jenis kelamin harus L (Laki-laki) atau P (Perempuan).',
            'alamat.required' => 'Alamat wajib diisi.',
            'no_hp.required' => 'Nomor HP wajib diisi.',
            'no_hp.regex' => 'Format nomor HP tidak valid.',
            'no_hp.min' => 'Nomor HP minimal 10 digit.',
            'no_hp.max' => 'Nomor HP maksimal 15 digit.',
            'jenis_pemeriksaan_id.required' => 'Jenis pemeriksaan wajib dipilih.',
            'jenis_pemeriksaan_id.exists' => 'Jenis pemeriksaan tidak valid.',
            'keluhan.max' => 'Keluhan maksimal 1000 karakter.',
            'riwayat_penyakit.max' => 'Riwayat penyakit maksimal 1000 karakter.',
            'alergi_obat.max' => 'Alergi obat maksimal 500 karakter.',
            'kontak_darurat_nama.max' => 'Nama kontak darurat maksimal 255 karakter.',
            'kontak_darurat_hp.regex' => 'Format nomor HP kontak darurat tidak valid.',
            'kontak_darurat_hp.min' => 'Nomor HP kontak darurat minimal 10 digit.',
            'kontak_darurat_hp.max' => 'Nomor HP kontak darurat maksimal 15 digit.',
            'prioritas.in' => 'Prioritas harus normal, urgent, atau emergency.'
        ];
    }

    /**
     * Get custom attributes for validator errors.
     *
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'nik' => 'NIK',
            'nama' => 'nama',
            'tanggal_lahir' => 'tanggal lahir',
            'jenis_kelamin' => 'jenis kelamin',
            'alamat' => 'alamat',
            'no_hp' => 'nomor HP',
            'jenis_pemeriksaan_id' => 'jenis pemeriksaan',
            'keluhan' => 'keluhan',
            'riwayat_penyakit' => 'riwayat penyakit',
            'alergi_obat' => 'alergi obat',
            'kontak_darurat_nama' => 'nama kontak darurat',
            'kontak_darurat_hp' => 'nomor HP kontak darurat',
            'prioritas' => 'prioritas'
        ];
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        // Clean NIK from any non-numeric characters
        if ($this->has('nik')) {
            $this->merge([
                'nik' => preg_replace('/[^0-9]/', '', $this->nik)
            ]);
        }

        // Clean phone numbers
        if ($this->has('no_telepon')) {
            $this->merge([
                'no_telepon' => preg_replace('/[^0-9+\-]/', '', $this->no_telepon)
            ]);
        }

        if ($this->has('kontak_darurat_telepon')) {
            $this->merge([
                'kontak_darurat_telepon' => preg_replace('/[^0-9+\-]/', '', $this->kontak_darurat_telepon)
            ]);
        }

        // Set default prioritas if not provided
        if (!$this->has('prioritas')) {
            $this->merge([
                'prioritas' => 'normal'
            ]);
        }
    }
}

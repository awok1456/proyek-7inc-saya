<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AdminAuthController;
use App\Http\Controllers\Api\WriterAuthController;
use App\Http\Controllers\Api\UnifiedLoginController; // Ditambahkan
use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\BulkActionController;
use App\Http\Controllers\ExportController;
use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\LogoController;
use App\Http\Controllers\Api\AboutController;
use App\Http\Controllers\Api\NewsController;
use App\Http\Controllers\Api\BisnisKamiFullController;
use App\Http\Controllers\Api\WorksController;
use App\Http\Controllers\Api\JobWorksController;
use App\Http\Controllers\Api\SocialLinkController;
use App\Http\Controllers\Api\RequirementController;
use App\Http\Controllers\Api\InternshipHeroController;
use App\Http\Controllers\Api\InternshipCoreValueController;
use App\Http\Controllers\Api\InternshipTermsController;
use App\Http\Controllers\Api\InternshipFormationController;
use App\Http\Controllers\Api\InternshipFacilityController;
use App\Http\Controllers\Api\HeroSectionController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\ContentAssignmentController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\InternshipProgramController;
use App\Http\Controllers\Api\InternshipApplicationController;
use App\Http\Controllers\Api\InternshipDashboardController;
use App\Http\Controllers\Api\JobVacancyController;
use App\Http\Controllers\Api\JobCandidateController;

// Endpoint Registrasi (tetap terpisah untuk saat ini)
Route::post('/admin/register', [AdminAuthController::class, 'register']);
Route::post('/writer/register', [WriterAuthController::class, 'register']);

// Penjelasan: Endpoint login terpadu. Semua peran (admin, writer)
// akan login melalui satu endpoint ini untuk proses yang konsisten.
Route::post('/login', [UnifiedLoginController::class, 'login']);

// ========== PUBLIC (Bisa diakses tanpa login) ==========
Route::prefix('public')->group(function () {
    Route::get('/admin/logo', [LogoController::class, 'show']);
    Route::get('/about', [AboutController::class, 'show']);
    Route::get('/berita', [NewsController::class, 'index']);
    Route::get('/news', [NewsController::class, 'index']);
    Route::get('/berita/{idOrSlug}', [NewsController::class, 'show']);
    Route::get('/news/{idOrSlug}', [NewsController::class, 'show']);
    Route::get('/bisnis-kami-full', [BisnisKamiFullController::class, 'show']);
    Route::get('/works/latest', [WorksController::class, 'latest']);
    Route::get('/social-links', [SocialLinkController::class, 'publicIndex']);
    Route::get('/internship/hero', [InternshipHeroController::class, 'show']);
    Route::get('/internship/core-values', [InternshipCoreValueController::class, 'index']);
    Route::get('/internship/terms', [InternshipTermsController::class, 'show']);
    Route::get('/internship/formations', [InternshipFormationController::class, 'index']);
    Route::get('/internship/facilities', [InternshipFacilityController::class, 'index']);
    Route::get('/hero', [HeroSectionController::class, 'show']);
    Route::get('/job-works', [JobWorksController::class, 'index']);
    Route::get('/lowongan-kerja', [JobWorksController::class, 'index']);
    Route::get('/job-works/{id}', [JobWorksController::class, 'show']);
    Route::get('/lowongan-kerja/{id}', [JobWorksController::class, 'show']);
    Route::get('/requirements/by-job/{jobWorkId}', [RequirementController::class, 'showByJob']);
    Route::get('/requirements/{id}', [RequirementController::class, 'showPublicById']);
    Route::get('/kontak', [ContactController::class, 'showPublic']);
    Route::post('/internship-applications', [InternshipApplicationController::class, 'store']);
    Route::get('/job-vacancies', [JobVacancyController::class, 'indexPublic']);
});

// ===================================================
// ========== AREA OTENTIKASI (Wajib Login) ==========
// ===================================================
Route::middleware(['auth:sanctum'])->group(function () {

    // Kategori dapat diakses oleh admin (CRUD) dan writer (hanya baca).
    // Logika otorisasi ada di dalam controller.
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/categories/{id}', [CategoryController::class, 'show']);
    Route::post('/categories', [CategoryController::class, 'store'])->middleware('role:admin');
    Route::put('/categories/{id}', [CategoryController::class, 'update'])->middleware('role:admin');
    Route::delete('/categories/{id}', [CategoryController::class, 'destroy'])->middleware('role:admin');

    // Penjelasan: Grup rute untuk writer. Semua endpoint di sini dilindungi
    // oleh middleware 'auth:sanctum' untuk memastikan pengguna sudah login,
    // dan 'role:writer' untuk memastikan hanya pengguna dengan peran 'writer'
    // yang dapat mengaksesnya.
    Route::prefix('writer')->middleware('role:writer')->group(function () {
        Route::get('/me', [WriterAuthController::class, 'me']);
        Route::post('/change-password', [WriterAuthController::class, 'changePassword']);
        Route::post('/update-avatar',  [WriterAuthController::class, 'updateAvatar']);
        Route::post('/update-profile', [WriterAuthController::class, 'updateProfile']);
        Route::post('/logout',         [WriterAuthController::class, 'logout']);
        Route::get('/activity', [ActivityLogController::class, 'myActivity']);
        Route::get('/news', [NewsController::class, 'writerIndex']);
        Route::post('/news', [NewsController::class, 'writerStore']);
        Route::patch('/news/{idOrSlug}', [NewsController::class, 'writerUpdate']);
        Route::delete('/news/{idOrSlug}', [NewsController::class, 'writerDestroy']);
        Route::get('/media', [MediaController::class, 'writerIndex']);
        Route::post('/media/upload', [MediaController::class, 'writerStore']);
        Route::delete('/media/{id}', [MediaController::class, 'writerDestroy']);
        Route::get('/assignments', [ContentAssignmentController::class, 'getMyAssignments']);
        Route::get('/assignments/{id}', [ContentAssignmentController::class, 'show']);
        Route::post('/assignments/{id}/acknowledge', [ContentAssignmentController::class, 'acknowledge']);
        Route::post('/assignments/{id}/start', [ContentAssignmentController::class, 'startWorking']);
        Route::post('/assignments/{id}/submit', [ContentAssignmentController::class, 'submit']);
    });

    // Penjelasan: Grup rute untuk admin. Mirip dengan writer, semua endpoint
    // di sini juga dilindungi oleh 'auth:sanctum' dan 'role:admin'
    // untuk memastikan keamanan dan otorisasi yang tepat.
    Route::prefix('admin')->middleware('role:admin')->group(function () {
        Route::get('/me', [AdminAuthController::class, 'me']);
        Route::post('/change-password', [AdminAuthController::class, 'changePassword']);
        Route::post('/update-avatar',  [AdminAuthController::class, 'updateAvatar']);
        Route::post('/update-profile', [AdminAuthController::class, 'updateProfile']);
        Route::post('/logout',         [AdminAuthController::class, 'logout']);
        Route::get('/activity-logs', [ActivityLogController::class, 'index']);
        Route::get('/activity-logs/model/{modelType}/{modelId}', [ActivityLogController::class, 'modelHistory']);
        Route::delete('/activity-logs/old', [ActivityLogController::class, 'clearOldLogs']);
        Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
        Route::get('/dashboard/category-stats', [DashboardController::class, 'categoryStats']);
        Route::get('/dashboard/writer-stats', [DashboardController::class, 'writerStats']);
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::get('/users/{id}', [UserController::class, 'show']);
        Route::put('/users/{id}', [UserController::class, 'update']);
        Route::delete('/users/{id}', [UserController::class, 'destroy']);
        Route::get('/users/deleted', [UserController::class, 'deleted']);
        Route::post('/users/{id}/restore', [UserController::class, 'restore']);
        Route::post('/logo',  [LogoController::class, 'store']);
        Route::post('/about', [AboutController::class, 'store']);
        Route::post('/about/paragraph', [AboutController::class, 'updateParagraph']);
        Route::post('/about/core-text', [AboutController::class, 'updateCoreText']);
        Route::get('/kontak', [ContactController::class, 'showAdmin']);
        Route::put('/kontak', [ContactController::class, 'update']);
        Route::get('/news', [NewsController::class, 'adminIndex']);
        Route::get('/news/pending', [NewsController::class, 'pendingApproval']);
        Route::get('/news/deleted', [NewsController::class, 'deletedNews']);
        Route::post('/news', [NewsController::class, 'store']);
        Route::patch('/news/{idOrSlug}', [NewsController::class, 'update']);
        Route::post('/news/{idOrSlug}', [NewsController::class, 'update']);
        Route::delete('/news/{idOrSlug}', [NewsController::class, 'destroy']);
        Route::post('/news/{idOrSlug}/publish', [NewsController::class, 'togglePublish']);
        Route::post('/news/{idOrSlug}/approve', [NewsController::class, 'approveNews']);
        Route::post('/news/{idOrSlug}/reject', [NewsController::class, 'rejectNews']);
        Route::post('/news/{id}/restore', [NewsController::class, 'restoreNews']);
        Route::delete('/news/{id}/force-delete', [NewsController::class, 'forceDelete']);
        Route::post('/news/{idOrSlug}/schedule', [NewsController::class, 'schedulePublish']);
        Route::post('/news/{idOrSlug}/cancel-schedule', [NewsController::class, 'cancelSchedule']);
        Route::post('/news/bulk/delete', [BulkActionController::class, 'deleteNews']);
        Route::post('/news/bulk/publish', [BulkActionController::class, 'publishNews']);
        Route::post('/news/bulk/unpublish', [BulkActionController::class, 'unpublishNews']);
        Route::post('/news/bulk/approve', [BulkActionController::class, 'approveNews']);
        Route::post('/news/bulk/category', [BulkActionController::class, 'updateCategory']);
        Route::get('/news/export/csv', [ExportController::class, 'newsCSV']);
        Route::get('/news/export/excel', [ExportController::class, 'newsExcel']);
        Route::get('/news/export/json', [ExportController::class, 'newsJSON']);
        Route::get('/news/export/html', [ExportController::class, 'newsHTML']);
        Route::put('/bisnis-kami-full/text', [BisnisKamiFullController::class, 'updateText']);
        Route::post('/bisnis-kami-full/image', [BisnisKamiFullController::class, 'updateImage']);
        Route::post('/works', [WorksController::class, 'store']);
        Route::patch('/works/{work}', [WorksController::class, 'update']);
        Route::get('/social-links', [SocialLinkController::class, 'adminIndex']);
        Route::put('/social-links', [SocialLinkController::class, 'bulkUpsert']);
        Route::get('/job-works', [JobWorksController::class, 'adminIndex']);
        Route::post('/job-works', [JobWorksController::class, 'store']);
        Route::put('/job-works/{id}', [JobWorksController::class, 'update']);
        Route::delete('/job-works/{id}', [JobWorksController::class, 'destroy']);
        Route::post('/requirements', [RequirementController::class, 'store']);
        Route::get('/requirements/{id}', [RequirementController::class, 'showAdmin']);
        Route::patch('/requirements/{id}', [RequirementController::class, 'update']);
        Route::delete('/requirements/{id}', [RequirementController::class, 'destroy']);
        Route::post('/requirements/{id}/items', [RequirementController::class, 'storeItem']);
        Route::patch('/requirements/{id}/items/{itemId}', [RequirementController::class, 'updateItem']);
        Route::delete('/requirements/{id}/items/{itemId}', [RequirementController::class, 'destroyItem']);
        Route::put('/requirements/{id}/items/bulk', [RequirementController::class, 'bulkUpsertItems']);
        Route::put('/requirements/{id}/items/reorder', [RequirementController::class, 'reorderItems']);
        Route::put('/internship/hero', [InternshipHeroController::class, 'updateText']);
        Route::post('/internship/hero/image', [InternshipHeroController::class, 'updateImage']);
        Route::get('/internships', [InternshipProgramController::class, 'adminIndex']);
        Route::post('/internships', [InternshipProgramController::class, 'store']);
        Route::put('/internships/{id}', [InternshipProgramController::class, 'update']);
        Route::delete('/internships/{id}', [InternshipProgramController::class, 'destroy']);
        Route::put('/internship/core-values/header', [InternshipCoreValueController::class, 'updateHeader']);
        Route::put('/internship/core-values/cards/{card}', [InternshipCoreValueController::class, 'updateCard']);
        Route::post('/internship/core-values/cards/{card}/image', [InternshipCoreValueController::class, 'updateCardImage']);
        Route::put('/internship/core-values/cards/reorder', [InternshipCoreValueController::class, 'reorder']);
        Route::put('/internship/terms/header', [InternshipTermsController::class, 'updateHeader']);
        Route::put('/internship/terms/items/{index}', [InternshipTermsController::class, 'updateItem']);
        Route::put('/internship/formations/header', [InternshipFormationController::class, 'updateHeader']);
        Route::put('/internship/formations/cards/{card}', [InternshipFormationController::class, 'updateCard']);
        Route::post('/internship/formations/cards/{card}/image', [InternshipFormationController::class, 'updateCardImage']);
        Route::put('/internship/facilities/header', [InternshipFacilityController::class, 'updateHeader']);
        Route::put('/internship/facilities/items/{index}', [InternshipFacilityController::class, 'updateItem']);
        Route::post('/hero', [HeroSectionController::class, 'store']);
        Route::get('/hero/{id}', [HeroSectionController::class, 'showAdmin']);
        Route::patch('/hero/{id}', [HeroSectionController::class, 'update']);
        Route::delete('/hero/{id}', [HeroSectionController::class, 'destroy']);
        Route::get('/media', [MediaController::class, 'adminIndex']);
        Route::post('/media/{id}/approve', [MediaController::class, 'approve']);
        Route::delete('/media/{id}', [MediaController::class, 'adminDestroy']);
        Route::post('/assignments', [ContentAssignmentController::class, 'assign']);
        Route::get('/assignments', [ContentAssignmentController::class, 'getAllAssignments']);
        Route::get('/assignments/{id}', [ContentAssignmentController::class, 'show']);
        Route::put('/assignments/{id}', [ContentAssignmentController::class, 'update']);
        Route::post('/assignments/{id}/mark-completed', [ContentAssignmentController::class, 'markCompleted']);
        Route::post('/assignments/{id}/cancel', [ContentAssignmentController::class, 'cancel']);
        Route::get('/comments/pending', [CommentController::class, 'pending']);
        Route::post('/comments/{id}/approve', [CommentController::class, 'approve']);
        Route::post('/comments/{id}/spam', [CommentController::class, 'markSpam']);
        Route::delete('/comments/{id}', [CommentController::class, 'destroy']);
        Route::get('/internship/dashboard', [InternshipDashboardController::class, 'getDashboard']);
        Route::get('/internship-applications', [InternshipApplicationController::class, 'index']);
        Route::get('/internship-applications/{id}', [InternshipApplicationController::class, 'show']);
        Route::put('/internship-applications/{id}', [InternshipApplicationController::class, 'updateStatus']);
        Route::delete('/internship-applications/{id}', [InternshipApplicationController::class, 'destroy']);
        Route::get('/internship-applications/by-position/{position}', [InternshipApplicationController::class, 'byPosition']);
        Route::get('/internship-applications-stats/by-position', [InternshipApplicationController::class, 'statisticsByPosition']);
        Route::post('/internship-applications/bulk/update-status', [InternshipApplicationController::class, 'bulkUpdateStatus']);
        Route::get('/internship-applications/export/csv', [InternshipApplicationController::class, 'export']);
        Route::get('/job-vacancies', [JobVacancyController::class, 'indexAdmin']);
        Route::post('/job-vacancies', [JobVacancyController::class, 'store']);
        Route::get('/job-vacancies/{id}', [JobVacancyController::class, 'show']);
        Route::put('/job-vacancies/{id}', [JobVacancyController::class, 'update']);
        Route::delete('/job-vacancies/{id}', [JobVacancyController::class, 'destroy']);
        Route::get('/job-candidates/{jobId}', [JobCandidateController::class, 'index']);
        Route::post('/job-candidates/upload/{jobId}', [JobCandidateController::class, 'import']);
        Route::post('/job-candidates/{jobId}/calculate-spk', [JobCandidateController::class, 'calculateSpk']);
        Route::delete('/job-candidates/{id}', [JobCandidateController::class, 'destroy']);
    });
});

// ========== PUBLIC COMMENTS (No auth required, Rate Limited) ==========
Route::middleware(['throttle:5,1'])->group(function () {
    Route::get('/news/{id}/comments', [CommentController::class, 'index']);
    Route::post('/news/{id}/comments', [CommentController::class, 'store']);
});

// ========== AUTHENTICATED COMMENTS ==========
Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/news/{id}/comments', [CommentController::class, 'index']);
    Route::post('/news/{id}/comments', [CommentController::class, 'store']);
});


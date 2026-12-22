<?php

namespace App\Http\Controllers;

use App\Models\Analysis;
use Inertia\Inertia;
use Illuminate\Http\Request;

class AnalysisListController extends Controller{
    function render(Request $request){
        if(!$request->user()) return redirect('/');
        $data = Analysis::where('user_id', $request->user()->id)
                ->oldest()->get()
                ->map(function($a) {
                    $rdm = $a->rdm;
                    return array_merge($a->only(['id', 'org', 'title']), [
                        'sector' => $rdm?->title,
                        'hasRDM' => !!$rdm,
                        'hasFRC' => !!$a->frc,
                        'isLegacy' => $a->isLegacy(),
                        'isLegacySector' => $rdm?->isLegacy
                    ]);
                });
        return Inertia::render('AnalysisList', ['analyses' => $data]);
    }

    function delete(Request $request){
        $analysis = static::getAnalysis($request);
        if(!$analysis) return;
        $analysis->delete();
        return to_route('analyses.render');
    }

    function update(Request $request){
        $analysis = static::getAnalysis($request);
        if(!$analysis) return;
        if($analysis->rdm?->isLegacy) static::invalid("cannot update analysis with legacy sector", [$analysis->rdm->title]);
        $analysis->updateVersion();
        return to_route('analyses.render');
    }
}
